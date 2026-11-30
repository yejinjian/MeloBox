#!/usr/bin/env node
/**
 * 为 Tauri externalBin 生成 melobox-cli-<triple>，并拷贝 CLI dist 到 resources/cli。
 * 运行时依赖本机 `node`（与 NAS 听筒同一套 dist 产物）。
 */
import { execSync } from "node:child_process";
import {
  chmodSync,
  cpSync,
  mkdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(clientRoot, "../..");
const cliPkg = path.join(repoRoot, "packages/cli");
const binariesDir = path.join(clientRoot, "src-tauri/binaries");
const resourcesCli = path.join(clientRoot, "src-tauri/resources/cli");

function hostTriple() {
  if (process.env.TAURI_ENV_TARGET_TRIPLE) {
    return process.env.TAURI_ENV_TARGET_TRIPLE;
  }
  try {
    const out = execSync("rustc -vV", { encoding: "utf8" });
    const line = out.split("\n").find((l) => l.startsWith("host: "));
    if (line) return line.slice("host: ".length).trim();
  } catch {
    /* fall through */
  }
  if (process.platform === "darwin") {
    return process.arch === "arm64" ? "aarch64-apple-darwin" : "x86_64-apple-darwin";
  }
  if (process.platform === "linux") {
    return process.arch === "arm64" ? "aarch64-unknown-linux-gnu" : "x86_64-unknown-linux-gnu";
  }
  return "x86_64-pc-windows-msvc";
}

function shellQuote(p) {
  return `'${p.replaceAll("'", "'\\''")}'`;
}

console.log("[prepare-cli-sidecar] building @melobox/cli …");
execSync("pnpm --filter @melobox/cli build", { cwd: repoRoot, stdio: "inherit" });

rmSync(resourcesCli, { recursive: true, force: true });
mkdirSync(resourcesCli, { recursive: true });
cpSync(path.join(cliPkg, "dist"), resourcesCli, { recursive: true });

mkdirSync(binariesDir, { recursive: true });
writeFileSync(path.join(binariesDir, ".gitkeep"), "", "utf8");

const bakedDist = path.join(cliPkg, "dist/index.js");
const triple = hostTriple();
const script = `#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
CANDIDATES=(
  "$HERE/../Resources/cli/index.js"
  "$HERE/resources/cli/index.js"
  "$HERE/../resources/cli/index.js"
  ${shellQuote(bakedDist)}
)
ENTRY=""
for c in "\${CANDIDATES[@]}"; do
  if [[ -f "$c" ]]; then ENTRY="$c"; break; fi
done
if [[ -z "$ENTRY" ]]; then
  echo "melobox-cli: no dist entry found — run packages/client/scripts/prepare-cli-sidecar.mjs" >&2
  exit 1
fi
exec node "$ENTRY" "$@"
`;

const named = path.join(binariesDir, `melobox-cli-${triple}`);
writeFileSync(named, script, "utf8");
chmodSync(named, 0o755);
const alias = path.join(binariesDir, "melobox-cli");
writeFileSync(alias, script, "utf8");
chmodSync(alias, 0o755);

console.log(`[prepare-cli-sidecar] binaries=${named}`);
console.log(`[prepare-cli-sidecar] resources=${resourcesCli}`);
