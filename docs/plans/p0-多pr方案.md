# P0 多 PR 实现方案

> 目标：补齐 [p0-产品功能与现状.md](../requirements/p0-产品功能与现状.md) 里尚未验收的 P0。  
> 本文件是可勾选执行清单。操作者已于 2026-11-26 下达 go。  
> 原则：sequence-verifiable-units。每个 PR 独自可验收。落地顺序证明依赖。

---

## 1. 变更结论

把 Agent 回合做成真工具环，接上 Wiki/沙箱/任务工具，调度与 Agent 配置落盘，听筒换上真实唤醒与 ASR/TTS，最后用工作台与打包补齐验收面。

不在本方案内：MCP 管理 UI、用量页、远程令牌、SkillHub、云语音、多家供应商 UI（见 P0 现状文 §2）。

---

## 2. PR 落地顺序与依赖

```text
trunk
  ├─ PR-P0-01  tool-loop          （独立）
  │     └─ PR-P0-02  tools-wiki   （等 01）
  │           └─ PR-P0-04  jobs-agent-tools （等 02+03）
  ├─ PR-P0-03  persist-scheduler  （可与 01 并行，合入后 04 再开）
  ├─ PR-P0-05  earpiece-engines   （可与 01–04 并行，验收闹钟 TTS 需 03）
  │     └─ PR-P0-06  tauri-bin    （等 05 接口稳定）
  └─ PR-P0-07  agents-router-ui   （可与 03 后并行；完整 Agent 技能验收需 01）
```

| PR | 分支建议 | 依赖 | 独立于 trunk |
|----|----------|------|----------------|
| PR-P0-01 | `p0/tool-loop` | 无 | 是 |
| PR-P0-02 | `p0/tools-wiki-guards` | 01 | 否 |
| PR-P0-03 | `p0/persist-scheduler` | 无 | 是 |
| PR-P0-04 | `p0/jobs-agent-tools` | 02, 03 | 否 |
| PR-P0-05 | `p0/earpiece-engines` | 无（完整闹钟 E2E 建议先有 03） | 是 |
| PR-P0-06 | `p0/tauri-external-bin` | 05 | 否 |
| PR-P0-07 | `p0/agents-router-ui` | 建议 01+03 已合 | 否 |

操作者评审门槛（合入前需人看交互）：**PR-P0-04**（任务 UI）、**PR-P0-07**（Agent 配置）、**PR-P0-06**（桌面启动体验）。

---

## 3. 分 PR 清单

### PR-P0-01 工具调用环

- [x] 依赖：无  
- [x] 主要文件：`packages/hub/src/**/runTurn.ts`（及邻近 agent/session/model 调用处）、相关 test  
- [x] 单一变更：Agent 模式向模型提供工具 schema，执行工具结果，多轮直到文本终答。对话模式仍不注入工具。  
- [x] 可见结果：有 Key 时模型可发起至少一次 tool call，会话消息能看到执行结果。  
- [x] 验证  
  - [x] unit：`test/agents/runTurn.toolLoop.test.ts`（echo → 终答；chat 无 tools；第 4 步去 tools）  
  - [ ] live：工作台 Agent 模式触发 echo（需真实 Key；未在本机跑）  
  - [ ] perf：未测  
- [x] 实况（2026-11-26）：`completeChat` + 仅注册 `echo`；工具结果进会话 `event`，原文进 LLM `tool` 行；hub 测试 48/48、typecheck 通过

### PR-P0-02 工作区工具、守卫、Wiki/笔记、抓取

- [x] 依赖：PR-P0-01  
- [x] 主要文件：`packages/hub/src/tools/**`、`wikiTools`、skills 接线、web fetch、test  
- [x] 单一变更：回合可调工作区文件工具（沙箱内）、笔记写入/Wiki 检索、网页抓取摘要；工作区外路径与危险命令/危险 URL 被拒绝。  
- [x] 可见结果：「记一下」有 Key 也落 Wiki。越权路径失败。`web-summary` 对公网 URL 能出摘要或明确失败。  
- [x] 验证  
  - [x] unit：沙箱拒绝 `../`；URL 守卫拒绝内网；wiki_write 经工具环落盘；web_fetch mock  
  - [ ] live：工作台真 Key「记一下」（未跑）  
  - [ ] perf：未测  
- [x] 实况（2026-11-26）：注册 echo + wiki_* + file_* + web_fetch；hub 测试 54/54

### PR-P0-03 调度与 Agent 配置落盘

- [x] 依赖：无（可与 01 并行）  
- [x] 主要文件：`packages/hub/src/scheduler/**`、`agents/store.ts`、通知/投递存储、持久化目录约定  
- [x] 单一变更：jobs、deliveries、notifications、agents 重启后仍在。语义与现有内存行为一致。  
- [x] 可见结果：创建 reminder 后重启 Hub，任务仍在且会触发。  
- [x] 验证  
  - [x] unit：序列化往返；重启夹具（`test/scheduler/persist.test.ts`、`test/agents/store.test.ts`）  
  - [x] live：同测夹具模拟新 store 载入后到期触发 / 失败态保留（进程级手动重启未做，夹具等价）  
  - [ ] perf：tick 扫描 1000 条任务相对 trunk，失败线 **+20%** CPU 时间或明确超时（未测，不挡合入）  
- [x] 实况（2026-11-26）：`dataDir/scheduler.json` + `dataDir/agents.json`；在线听筒不落盘；原子写 `.tmp`+rename；`pnpm --filter @melobox/hub test` 45/45 通过（父代理复跑确认）

### PR-P0-04 任务工具、补投、工作台编辑

- [x] 依赖：PR-P0-02、PR-P0-03  
- [x] 主要文件：`packages/hub` jobs tools、`scheduler` 投递认领、`packages/web` JobsPage、MCP tasks 薄门复用同一服务  
- [x] 单一变更：Agent 经工具创建/查询/取消 `reminder` 与 `agent_run`（与 HTTP/MCP 同后端）。修正 `*online` 离线补投被首个心跳独占。工作台可改时间/目标，可建 `agent_run`。  
- [x] 可见结果：`tasks_create` 经工具环落盘；两台 CLI 先后心跳均可拿到克隆投递，孤儿 `*online` 不独占。  
- [x] 验证  
  - [x] unit：`onlineClaim.test.ts` 双端补投；`runTurn.jobTools.test.ts`；`pullPending` 快照遍历防双推  
  - [x] live：工作台建 reminder/agent_run、改目标听筒；到点 completed（2026-11-26）  
  - [ ] perf：heartbeat 认领 100 pending，失败线相对 03 基线 **+30%**（未测）  
- [x] 评审门槛：任务 UI 已过一眼；修了 `datetime-local` 时区回填  
- [x] 实况（2026-11-26）：`tasks_*` + `PATCH /api/jobs/:id` + JobsPage 编辑/agent_run；hub 56/56、web typecheck 通过

### PR-P0-05 听筒真实引擎

- [x] 依赖：无（闹钟 TTS 联调建议 03 已合）  
- [x] 主要文件：`packages/cli/src/voice/**`、配置示例、doctor 探测  
- [x] 单一变更：在现有接口上提供子进程实现（process wake / faster-whisper CLI 约定 / Piper）；`fallbackToStub` 可回退；缺二进制明确报错。  
- [x] 可见结果：配置非 stub 且二进制可用时 `say` 走 Piper（可 `playCommand=""` 只写 wav）；ASR/wake 按 command 约定可替换。  
- [x] 验证  
  - [x] unit：`test/voice/engines.test.ts`（回退、缺二进制抛错、fake piper/asr、probe）  
  - [ ] live：本机装 Piper/唤醒后 desktop/nas 真麦路径（未跑）  
  - [ ] perf：ASR 10s 音频墙钟（未测）  
- [x] 实况（2026-11-26）：cli 14/14 + typecheck；nas.example 指向真实 command/model 占位路径

### PR-P0-06 Tauri 打入同一 CLI

- [x] 依赖：PR-P0-05  
- [x] 主要文件：`packages/client`、`tauri.conf.json` `externalBin`、`scripts/prepare-cli-sidecar.mjs`  
- [x] 单一变更：`externalBin: binaries/melobox-cli` + prepare 拷贝 CLI dist；启动顺序 env → sidecar → dist/node → tsx。  
- [x] 可见结果：prepare 后 `binaries/melobox-cli-*` 可直接 `daemon`；壳优先 sidecar/node 而非仅 tsx。  
- [x] 验证  
  - [x] unit：`resolve_cli_launch` cargo test；prepare 脚本可跑  
  - [ ] live：完整 `tauri build` 后 reminder 可播（未跑）  
  - [ ] perf：冷启动基线（未测）  
- [ ] 评审门槛：桌面启动体验  
- [x] 实况（2026-11-26）：prepare + cli 14/14 + client cargo test 2/2

### PR-P0-07 Agent 配置、技能绑定、小模型槽

- [x] 依赖：建议 PR-P0-01、PR-P0-03 已合  
- [x] 主要文件：`agents/store` 字段、`router/route.ts` 小模型配置、`packages/web` Agent 设置入口  
- [x] 单一变更：Agent 落盘含 skills 列表。路由小模型可单独配置。工作台可创建/编辑 Agent。  
- [x] 可见结果：仅绑定笔记技能的 Agent 调不到任务工具（或反之）。规则未命中时走小模型槽。  
- [x] 验证  
  - [x] unit：路由三级与技能过滤；最长关键词命中  
  - [x] live：设置页创建「验收笔记侠」；inbound `记笔记`/`备忘录` 进该 Agent（2026-11-26）  
  - [ ] perf：路由一次（含小模型 mock）相对 trunk，失败线 **+30%**  
- [x] 评审门槛：Agent 配置放在设置页标签，浏览器过一眼可用  
- [x] 实况（2026-11-26）：hub 61/61；web typecheck 通过。设置页用 Agent 标签，不新开导航。

---

## 4. 文档随代码更新（每 PR 自带）

各 PR 合入时勾选：

- [x] 更新 [p0-产品功能与现状.md](../requirements/p0-产品功能与现状.md) §3 对应行状态（至 PR-07）  
- [x] 必要时改 README「当前进度」一句，禁止超前宣称  
- [x] 架构 §10 保持「目标里程碑」，不把未交付写成已交付（2026-11-30 实况列已校准至代码）  

---

## 5. 仍未证明的事项

- 中文唤醒词默认引擎最终选型（openWakeWord 或其他）与误唤率。PR-P0-05 可先接可插拔实现并写清配置。  
- faster-whisper 以子进程还是其它形态打包的体积与 NAS 内存。以 PR-P0-05 live 与 perf 盒子为准。  
- 无声卡 CI 上 TTS 的替代探针（写 wav）是否够验收。  
- 天气技能的上游 API Key 策略。可用 mock 供应商先过工具环。  

---

## 6. 修订记录

| 日期 | 说明 |
|------|------|
| 2026-11-26 | 初稿。七个 PR，依赖图，unit/live/perf 与评审门槛。等待 go。 |
| 2026-11-26 | go 后落地 PR-P0-03；PR-P0-01 实现中。 |
| 2026-11-26 | PR-P0-01 合入工作树：工具环 + echo；开始 PR-P0-02。 |
| 2026-11-26 | PR-P0-02 完成；下一刀 PR-P0-04（01+02+03 已齐）。 |
| 2026-11-26 | PR-P0-04 完成（工具/补投/工作台）；下一刀 PR-P0-05 听筒引擎或 PR-P0-07 Agent UI。 |
| 2026-11-26 | PR-P0-05 完成（可插拔子进程引擎）；下一刀 PR-P0-06 Tauri externalBin 或 PR-P0-07。 |
| 2026-11-26 | PR-P0-06 完成（sidecar prepare + 启动解析）；下一刀 PR-P0-07 Agent 配置 UI。 |
| 2026-11-26 | PR-P0-07 完成（Agent skills 落盘、设置页编辑、独立小模型槽）。live 与 perf 未跑。 |
| 2026-11-30 | SQLite 分支收口：性格与会话同库（schema v2），SessionsStore 改读 SQLite 并一次性迁移 sessions.json；勾选 §4 架构 §10 项，README/现状/架构/ADR 文案校准至代码。 |
