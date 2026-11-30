use serde::Serialize;
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::sync::Mutex;
use std::thread;
use std::time::Duration;
use tauri::{Manager, RunEvent, State, WebviewUrl, WebviewWindowBuilder};

const DEFAULT_HUB: &str = "http://127.0.0.1:8787";
const DEFAULT_CONTROL_PORT: u16 = 18787;

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ClientConfigDto {
  pub hub_url: String,
  pub control_port: u16,
  pub token: Option<String>,
  pub cli_alive: bool,
}

struct DaemonState {
  child: Mutex<Option<Child>>,
  hub_url: String,
  control_port: u16,
  token: Option<String>,
}

#[tauri::command]
fn get_client_config(state: State<'_, DaemonState>) -> ClientConfigDto {
  ClientConfigDto {
    hub_url: state.hub_url.clone(),
    control_port: state.control_port,
    token: state.token.clone(),
    cli_alive: control_status_ok(state.control_port),
  }
}

#[tauri::command]
fn cli_status(state: State<'_, DaemonState>) -> Result<serde_json::Value, String> {
  let url = format!("http://127.0.0.1:{}/status", state.control_port);
  ureq::get(&url)
    .timeout(Duration::from_secs(2))
    .call()
    .map_err(|e| e.to_string())?
    .into_json()
    .map_err(|e| e.to_string())
}

fn repo_root() -> PathBuf {
  PathBuf::from(env!("CARGO_MANIFEST_DIR"))
    .join("../..")
    .join("..")
    .canonicalize()
    .unwrap_or_else(|_| PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../.."))
}

fn load_client_json(root: &Path) -> (String, u16, Option<String>, PathBuf) {
  let path = root.join("packages/client/config/client.json");
  let mut hub = std::env::var("MELOBOX_HUB").unwrap_or_else(|_| DEFAULT_HUB.to_string());
  let mut port = DEFAULT_CONTROL_PORT;
  let mut token = std::env::var("MELOBOX_TOKEN").ok().filter(|s| !s.is_empty());
  let mut cli_config = root.join("packages/cli/config/desktop.example.json");

  if let Ok(raw) = std::fs::read_to_string(&path) {
    if let Ok(v) = serde_json::from_str::<serde_json::Value>(&raw) {
      if let Some(u) = v.get("hubUrl").and_then(|x| x.as_str()) {
        if std::env::var("MELOBOX_HUB").is_err() {
          hub = u.to_string();
        }
      }
      if let Some(p) = v.get("controlPort").and_then(|x| x.as_u64()) {
        port = p as u16;
      }
      if token.is_none() {
        if let Some(t) = v.get("token").and_then(|x| x.as_str()) {
          if !t.is_empty() {
            token = Some(t.to_string());
          }
        }
      }
      if let Some(rel) = v.get("cliConfig").and_then(|x| x.as_str()) {
        let from_root = root.join(rel);
        let from_cfg = path.parent().unwrap_or(root).join(rel);
        if from_root.exists() {
          cli_config = from_root;
        } else if from_cfg.exists() {
          cli_config = from_cfg;
        }
      }
    }
  }

  (hub, port, token, cli_config)
}

fn control_status_ok(port: u16) -> bool {
  let url = format!("http://127.0.0.1:{}/status", port);
  ureq::get(&url).timeout(Duration::from_millis(800)).call().is_ok()
}

fn wait_control(port: u16, attempts: u32) -> bool {
  for _ in 0..attempts {
    if control_status_ok(port) {
      return true;
    }
    thread::sleep(Duration::from_millis(400));
  }
  false
}

fn post_shutdown(port: u16) {
  let url = format!("http://127.0.0.1:{}/shutdown", port);
  let _ = ureq::post(&url).timeout(Duration::from_secs(2)).call();
}

fn daemon_args(
  hub_url: &str,
  control_port: u16,
  token: Option<&str>,
  cli_config: &Path,
) -> Vec<String> {
  let mut args = vec![
    "daemon".into(),
    "--profile".into(),
    "desktop".into(),
    "--config".into(),
    cli_config.display().to_string(),
    "--hub".into(),
    hub_url.to_string(),
    "--control-port".into(),
    control_port.to_string(),
  ];
  if let Some(t) = token {
    args.push("--token".into());
    args.push(t.to_string());
  }
  args
}

/** 与 NAS 同一 CLI：环境变量 → externalBin sidecar → dist/node → 开发 tsx。 */
fn resolve_cli_launch(root: &Path) -> Result<(PathBuf, Vec<String>), String> {
  if let Ok(bin) = std::env::var("MELOBOX_CLI_BIN") {
    return Ok((PathBuf::from(bin), Vec::new()));
  }

  if let Some(sidecar) = find_bundled_sidecar() {
    return Ok((sidecar, Vec::new()));
  }

  let dist = root.join("packages/cli/dist/index.js");
  if dist.is_file() {
    return Ok((PathBuf::from("node"), vec![dist.display().to_string()]));
  }

  let src = root.join("packages/cli/src/index.ts");
  if src.is_file() {
    return Ok((
      PathBuf::from("pnpm"),
      vec![
        "--filter".into(),
        "@melobox/cli".into(),
        "exec".into(),
        "tsx".into(),
        "src/index.ts".into(),
      ],
    ));
  }

  Err(
    "找不到 melobox-cli：请设置 MELOBOX_CLI_BIN，或运行 prepare-cli-sidecar / pnpm --filter @melobox/cli build"
      .into(),
  )
}

fn find_bundled_sidecar() -> Option<PathBuf> {
  let exe = std::env::current_exe().ok()?;
  let dir = exe.parent()?;
  let triple = option_env!("TAURI_ENV_TARGET_TRIPLE")
    .map(str::to_string)
    .or_else(|| std::env::var("TAURI_ENV_TARGET_TRIPLE").ok())
    .unwrap_or_else(|| {
      if cfg!(target_os = "macos") {
        if cfg!(target_arch = "aarch64") {
          "aarch64-apple-darwin".into()
        } else {
          "x86_64-apple-darwin".into()
        }
      } else if cfg!(target_os = "linux") {
        if cfg!(target_arch = "aarch64") {
          "aarch64-unknown-linux-gnu".into()
        } else {
          "x86_64-unknown-linux-gnu".into()
        }
      } else {
        "x86_64-pc-windows-msvc".into()
      }
    });

  let candidates = [
    dir.join(format!("melobox-cli-{triple}")),
    dir.join("melobox-cli"),
    // 开发态：src-tauri/binaries
    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("binaries").join(format!("melobox-cli-{triple}")),
    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("binaries").join("melobox-cli"),
  ];
  candidates.into_iter().find(|p| p.is_file())
}

fn spawn_cli_daemon(
  root: &Path,
  hub_url: &str,
  control_port: u16,
  token: Option<&str>,
  cli_config: &Path,
) -> Result<Child, String> {
  let (program, prefix) = resolve_cli_launch(root)?;
  let mut args = prefix;
  args.extend(daemon_args(hub_url, control_port, token, cli_config));

  let mut cmd = Command::new(&program);
  cmd.args(&args)
    .current_dir(root)
    .stdin(Stdio::null())
    .stdout(Stdio::inherit())
    .stderr(Stdio::inherit());
  cmd
    .spawn()
    .map_err(|e| format!("spawn {} failed: {e}", program.display()))
}

fn stop_daemon(state: &DaemonState) {
  post_shutdown(state.control_port);
  thread::sleep(Duration::from_millis(500));
  if let Ok(mut guard) = state.child.lock() {
    if let Some(mut child) = guard.take() {
      // 若 shutdown 未退出，强杀
      match child.try_wait() {
        Ok(Some(_)) => {}
        _ => {
          let _ = child.kill();
          let _ = child.wait();
        }
      }
    }
  }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  let root = repo_root();
  let (hub_url, control_port, token, cli_config) = load_client_json(&root);
  // debug：走 Vite /api 代理，基址留空；release：直连 Hub
  let inject = if cfg!(debug_assertions) {
    format!("window.__MELOBOX_HUB_BASE__='';window.__MELOBOX_CONTROL_PORT__={control_port};")
  } else {
    format!(
      "window.__MELOBOX_HUB_BASE__={};window.__MELOBOX_CONTROL_PORT__={};",
      serde_json::to_string(&hub_url).unwrap_or_else(|_| format!("\"{DEFAULT_HUB}\"")),
      control_port
    )
  };

  let child = match spawn_cli_daemon(
    &root,
    &hub_url,
    control_port,
    token.as_deref(),
    &cli_config,
  ) {
    Ok(c) => {
      if wait_control(control_port, 40) {
        eprintln!(
          "[melobox-client] CLI control ready at 127.0.0.1:{control_port} hub={hub_url}"
        );
      } else {
        eprintln!(
          "[melobox-client] CLI started but control :{control_port} not ready yet"
        );
      }
      Some(c)
    }
    Err(err) => {
      eprintln!("[melobox-client] CLI spawn skipped/failed: {err}");
      None
    }
  };

  let state = DaemonState {
    child: Mutex::new(child),
    hub_url: hub_url.clone(),
    control_port,
    token: token.clone(),
  };

  tauri::Builder::default()
    .manage(state)
    .invoke_handler(tauri::generate_handler![get_client_config, cli_status])
    .setup(move |app| {
      let url = if cfg!(dev) {
        WebviewUrl::External("http://localhost:5173".parse().expect("dev url"))
      } else {
        WebviewUrl::App("index.html".into())
      };
      WebviewWindowBuilder::new(app, "main", url)
        .title("MeloBox")
        .inner_size(1080.0, 780.0)
        .resizable(true)
        .initialization_script(&inject)
        .build()?;
      Ok(())
    })
    .build(tauri::generate_context!())
    .expect("error while building MeloBox client")
    .run(|app_handle, event| {
      if matches!(
        event,
        RunEvent::Exit | RunEvent::ExitRequested { .. }
      ) {
        if let Some(state) = app_handle.try_state::<DaemonState>() {
          stop_daemon(&state);
        }
      }
    });
}

#[cfg(test)]
mod tests {
  use super::*;
  use std::fs;

  #[test]
  fn resolve_cli_launch_returns_sidecar_or_node_or_tsx() {
    let root = repo_root();
    let (program, prefix) = resolve_cli_launch(&root).expect("launch");
    let name = program.file_name().and_then(|s| s.to_str()).unwrap_or("");
    assert!(
      name.contains("melobox-cli") || name == "node" || name == "pnpm",
      "unexpected program {program:?} prefix={prefix:?}"
    );
  }

  #[test]
  fn load_client_json_reads_hub_and_port() {
    let tmp = std::env::temp_dir().join(format!("melobox-client-cfg-{}", std::process::id()));
    let cfg_dir = tmp.join("packages/client/config");
    fs::create_dir_all(&cfg_dir).unwrap();
    fs::create_dir_all(tmp.join("packages/cli/config")).unwrap();
    let cli_cfg = tmp.join("packages/cli/config/desktop.example.json");
    fs::write(&cli_cfg, "{}").unwrap();
    fs::write(
      cfg_dir.join("client.json"),
      r#"{
        "hubUrl": "http://10.0.0.2:8787",
        "controlPort": 19001,
        "cliConfig": "packages/cli/config/desktop.example.json",
        "token": "t1"
      }"#,
    )
    .unwrap();

    // 清掉环境覆盖，保证读文件
    // SAFETY: test-only env mutation
    std::env::remove_var("MELOBOX_HUB");
    std::env::remove_var("MELOBOX_TOKEN");

    let (hub, port, token, path) = load_client_json(&tmp);
    assert_eq!(hub, "http://10.0.0.2:8787");
    assert_eq!(port, 19001);
    assert_eq!(token.as_deref(), Some("t1"));
    assert_eq!(path, cli_cfg);
    let _ = fs::remove_dir_all(tmp);
  }
}
