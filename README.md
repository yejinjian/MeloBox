# MeloBox

家庭局域网共享 AI Agent 中枢。需求见 `docs/requirements/`（[P0 现状](docs/requirements/p0-产品功能与现状.md)、[对齐清单](docs/requirements/countbot-功能对齐清单.md)），方案见 [docs/plans/p0-多pr方案.md](docs/plans/p0-多pr方案.md)，词表见 `CONTEXT.md`。

## 当前进度

以 [docs/requirements/p0-产品功能与现状.md](docs/requirements/p0-产品功能与现状.md) 为准。缺口与 PR 切分见 [docs/plans/p0-多pr方案.md](docs/plans/p0-多pr方案.md)；P1 见 [docs/plans/p1-多pr方案.md](docs/plans/p1-多pr方案.md)。

- **M0（已有）**：Hub + Web 一轮 OpenAI-compatible 对话 + Agent/对话双模式
- **M1（部分）**：`melobox-cli` daemon + 127.0.0.1 控制口 + 可插拔语音接口（已实现 process wake / faster-whisper / Piper 子进程；`desktop.example.json` 仍默认 stub）+ 文本入站。真实引擎 live 麦路径未跑
- **M2（部分）**：Router（规则，然后独立小模型槽，再默认）+ Agent 落盘（含 skills）与设置页配置 + `/api/inbound` 后台接会话 + 用量计数。关键字 live 与路由 perf 未测
- **M3（部分）**：五项 Skill 播种 + 启停 + Hub 导入 API + Wiki 页；有 Key 时 Agent 工具环已通（wiki/file/shell/web/weather/tasks），无 Key 走本地捷径
- **M4（部分）**：Scheduler / 通知 / 心跳投递 / MCP tasks 薄门 / 沙箱 / Tauri 壳均有骨架；调度与通知已落盘 `scheduler.json`（听筒在线态在内存），沙箱已进回合，Tauri `externalBin` 已配并 prepare 拷贝 CLI（完整 `tauri build` 未跑）
- **M5（部分）**：远程令牌、doctor、工作台调度/通知、NAS 文档、闹钟 e2e 测试有基础；完整听筒验收未过
- **Agent 会话流式（P1，本轮）**：Agent 模式每一步改走流式模型请求，文字逐字到达；工具调用增量拼装执行，执行时向工作台推 `tool` 事件；工具轮前言与终答都留在会话里。已用本地 OpenAI-compatible 兼容端点验证帧顺序，**真供应商 Key 未跑**
- **SQLite**：`dataDir/melobox.db` schema v2（`personalities` + `sessions`/`messages`）；Agent 绑定性格并注入系统提示，工作台设置页可选性格；`SessionsStore` 改读 SQLite，启动时一次性从 `sessions.json` 迁入并改名 `.migrated`
- **Hub 托管 Web**：`packages/web` 构建产物由 Hub 在 `/` 提供（手机/局域网直连 `:8787`）

## 开发

```bash
cp .env.example .env   # 填入 MELOBOX_OPENAI_* 可选；不填则 mock 流
pnpm install
pnpm dev               # Hub :8787 + Web :5173（Vite 代理 /api）
```

工作台（对齐 CountBot 模块壳）：侧栏/手机底栏 — 会话 · 定时任务 · 通知 · 技能库 · 知识库 · 设置。
```

仅起 Hub 并托管已构建工作台（适合 NAS / 手机访问）：

```bash
pnpm build:web
pnpm dev:hub           # 或 pnpm build && pnpm start:hub
# 浏览器打开 http://<host>:8787/
```

听筒 CLI（另开终端，需 Hub 已启动）：

```bash
pnpm --filter @melobox/cli exec tsx src/index.ts daemon \
  --profile desktop \
  --config config/desktop.example.json

# 探活 / 测 TTS / 跳过采音直接入站
pnpm --filter @melobox/cli exec tsx src/index.ts doctor --hub http://127.0.0.1:8787
pnpm --filter @melobox/cli exec tsx src/index.ts say "测试播报"
pnpm --filter @melobox/cli exec tsx src/index.ts utterance "明天早上闹钟"
```

NAS 无头与验收见 `docs/deploy/`。

桌面壳（需先起 Hub；Rust + Tauri）：

```bash
pnpm --filter @melobox/client dev
```

详见 `packages/client/README.md`。

测试 / 类型检查：

```bash
pnpm test
pnpm typecheck
```

## 包边界

| 包 | 职责 |
|----|------|
| `packages/hub` | 中枢 Node API + 托管 web dist |
| `packages/web` | 工作台 SPA（Hub / Tauri 共用） |
| `packages/cli` | 听筒 CLI（单一二进制；可插拔语音，示例默认 stub） |
| `packages/client` | Tauri 壳（嵌入 web + melobox-cli sidecar） |
| `packages/skills` | 内置技能播种包（M3） |
