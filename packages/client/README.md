# @melobox/client

桌面 Tauri 壳：加载同一套 `@melobox/web` 工作台，并 sidecar 拉起与 NAS 相同的 `melobox-cli` 产物。

## 前置

- Rust（`rustc` / `cargo`）
- 本机已能跑 Hub（`pnpm dev:hub`）与 `pnpm install`
- macOS 需 Xcode CLT（WebView）
- 生产 sidecar 依赖本机 `node`（包装脚本 `exec node …/cli/index.js`）

## 开发

另开终端先起中枢：

```bash
pnpm dev:hub
```

再起壳（会自动 `pnpm --filter @melobox/web dev`，并 spawn CLI daemon）：

```bash
pnpm --filter @melobox/client dev
```

配置见 [config/client.json](./config/client.json)：

| 字段 | 含义 |
|------|------|
| `hubUrl` | 中枢地址（可用环境变量 `MELOBOX_HUB` 覆盖） |
| `controlPort` | CLI 本机控制口，默认 `18787` |
| `cliConfig` | 相对仓库根的 CLI 配置路径 |
| `token` | 远程令牌（可用 `MELOBOX_TOKEN`） |

开发态工作台走 Vite `/api` 代理；release 构建由壳注入 `window.__MELOBOX_HUB_BASE__` 直连 Hub。

## CLI sidecar

启动解析顺序（见 `src-tauri/src/lib.rs`）：

1. `MELOBOX_CLI_BIN`（显式可执行文件）
2. Tauri `externalBin` / `src-tauri/binaries/melobox-cli-<triple>`
3. `node packages/cli/dist/index.js`（已 `pnpm --filter @melobox/cli build`）
4. 开发回退：`pnpm … tsx src/index.ts`

生成 sidecar：

```bash
pnpm --filter @melobox/client prepare:cli
```

会 build `@melobox/cli`、写入 `src-tauri/binaries/melobox-cli-*`，并拷贝 dist 到 `src-tauri/resources/cli`（打进 bundle）。

退出壳时会对控制口 `POST /shutdown`，失败则强杀子进程。

## 构建

```bash
pnpm --filter @melobox/client build
```

`build` 会先 `prepare:cli`，再 `tauri build`（`beforeBuildCommand` 也会再跑一遍 prepare + web build）。
