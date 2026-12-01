# P1 多 PR 方案

> 目标：补齐 [countbot-功能对齐清单.md](../requirements/countbot-功能对齐清单.md) §3.2 与总览表序 6b、17–25 里仍欠的 P1，以及 [v1-基本功能需求.md](../requirements/v1-基本功能需求.md) §0 批次 5「工作台与运维」。
> 本文件是可勾选执行清单。操作者已于 2026-12-01 下达「继续完成 P1」。
> 原则：sequence-verifiable-units。每个 PR 独自可验收。落地顺序证明依赖。
> 前提：P0 七刀已合入（工具环、工作区工具与守卫、调度落盘、任务工具、听筒引擎、Tauri sidecar、Agent 配置）；PR #1 的 SQLite 性格与会话、PR #2 的文案校准已合入。

---

## 1. 变更结论

P0 把主路径跑通，但「配好 Key 后工作台 Agent 会话能流式收到回复」这条仍有实质缺口，工作台的运维面也基本是空的。P1 分两条线：

**第一条线（先做）— Agent chat 真正对接 AI。**

2026-12-01 用本地假 OpenAI-compatible 端点实测，Hub 的 HTTP 链路本身是通的：对话模式逐字流出，Agent 模式也能拿到回复并执行工具。真正阻塞体验的是 Agent 模式（工作台默认模式）的回合实现：

1. `runToolLoop` 每一步都调非流式的 `completeChat`，整段生成完才 `yield` 一次 —— **Agent 会话没有流式**。
2. 模型在工具轮返回的文本（`stepResult.content`）被丢弃，用户看不到「我先查一下笔记」这类中间说明。
3. 工具执行期间不向前端推任何事件，界面只能干等。
4. 报错时整轮无 token，用户只拿到一条 error，没有已经生成的部分。

这几条合起来，就是「Agent chat 不像一个真 AI 应用」。PR-P1-01 只修这一件事。

**第二条线 — 家庭管理员要用的面板与开关。**

用量只存在内存、doctor 只有命令行、MCP 只有任务薄门、模型只能配一家、技能只能播种不能导入、听筒只有本地引擎、远程令牌只能靠环境变量、会话里看不到工具轨迹与附件。这些是 PR-P1-02 起的事。

不在本方案内（P2 / 后置，防范围回潮）：Snooze、思考档位、完整 cron UI、记忆库、Agent Team / 工作流 / Subagent、IM 渠道、多租户与配额、独立 Tools 页、外部编程代理、配置导入导出、原生移动听筒、中枢听麦。

P0 已交付能力一律不回退：工具环、沙箱与命令/URL 守卫、调度与投递落盘、听筒子进程引擎、Tauri `externalBin`、Agent 落盘含 skills 与性格。

---

## 2. PR 落地顺序与依赖

```text
trunk
├─ PR-P1-01  agent-chat-stream  （独立，先做）Agent 回合真流式 + 流式工具调用
│
├─ PR-P1-02  usage              （独立）用量落盘 + 设置页用量
├─ PR-P1-03  doctor             （独立）设置页运维自检
├─ PR-P1-04  model-providers    （建议 02、03 后：共享设置页落点）
│     ├─ PR-P1-05  tool-policy  （等 04）
│     │     ├─ PR-P1-06  mcp-manager   （等 05：统一工具策略）
│     │     └─ PR-P1-08  remote-access （等 05：安全页落点）
├─ PR-P1-07  skillhub-import    （独立；建议 04 后）
├─ PR-P1-09  session-trace      （独立，与 01 同改会话渲染，建议 01 后）
├─ PR-P1-10  cloud-voice        （独立，只动 CLI）
└─ PR-P1-11  wiki-editor        （独立）
```

| PR | 分支建议 | 依赖 | 独立于 trunk |
|----|----------|------|----------------|
| PR-P1-01 | `p1/agent-chat-stream` | 无 | 是 |
| PR-P1-02 | `p1/usage` | 无 | 是 |
| PR-P1-03 | `p1/doctor` | 无 | 是 |
| PR-P1-04 | `p1/model-providers` | 无硬依赖（建议 02、03 已合，减少设置页冲突） | 是 |
| PR-P1-05 | `p1/tool-policy` | 04 | 否 |
| PR-P1-06 | `p1/mcp-manager` | 05 | 否 |
| PR-P1-07 | `p1/skillhub-import` | 无硬依赖（导入 API P0 已有） | 是 |
| PR-P1-08 | `p1/remote-access` | 05 | 否 |
| PR-P1-09 | `p1/session-trace` | 建议 01 已合（同改 `SessionChatPane`） | 是 |
| PR-P1-10 | `p1/cloud-voice` | 无（复用 P0-05 可插拔引擎接口） | 是 |
| PR-P1-11 | `p1/wiki-editor` | 无 | 是 |

操作者评审门槛（合入前需人看交互）：**PR-P1-01**（Agent 会话流式手感与工具痕迹）、**PR-P1-04**（供应商与参数）、**PR-P1-05**（安全与工具开关）、**PR-P1-06**（MCP 面板）、**PR-P1-09**（会话轨迹与附件）。

---

## 3. 分 PR 清单

### PR-P1-01 Agent 回合真流式（先做）

- [x] 依赖：无
- [x] 清单 ID：**C-02**（流式回复）、**H-03**（Agent 模式具备工具调用环）、**A-04**（Agent 注入工具），修 P0-01 工具环的体验缺口
- [x] 现状缺口（2026-12-01 实测假 OpenAI-compatible 端点确认）
  - Agent 模式走 `runToolLoop` → `client.completeChat()`，整段生成完才 `yield` 一次，工作台看不到逐字流出。
  - 工具轮的模型文本被丢弃，用户看不到中间说明。
  - 工具执行期间无事件送达前端。
  - 报错时没有部分结果。
- [x] 主要文件：`packages/hub/src/models/openaiCompatible.ts`（`streamStep` + SSE 增量拼装）、`packages/hub/src/agents/runTurn.ts`（工具环改流式、`TurnEvent`）、`packages/hub/src/gateway/app.ts`（`tool` 帧转发）、`packages/web/src/services/sessions.ts`、`SessionChatPane.vue`
- [x] 单一变更：Agent 模式每一步走**流式**请求；工具调用增量拼装后执行；工具执行推 `tool` 事件；工具轮前言与终答都留在会话。对话模式行为不变。
- [x] 可见结果：配好 Key 后，Agent 模式发消息先看到文字逐字出现；调工具时会话出现工具痕迹，随后继续逐字输出终答。
- [x] 验证
  - [x] unit：`test/models/openaiCompatible.streamStep.test.ts`（8 例：纯文本、arguments 分片拼装、并行多工具、前言保留、空参数、坏 SSE 行、请求体带 stream+tools、4xx 报错）；`test/agents/runTurn.toolLoop.test.ts`（5 例：分步 token 顺序、工具事件夹在中间、第 4 步去 tools、对话模式不调 streamStep、失败保留已流出文字）；`test/gateway/app.test.ts`（会话与 inbound 两条 SSE 都带 `tool` 帧）；web `test/services/sessions.test.ts` + `test/api/sessions.stream.test.ts`（用真实 Hub 抓的 SSE 原文校验解析）
  - [x] live：本地 OpenAI-compatible 兼容端点（**不是真模型**）验证逐字到达与 `tool`→`token` 帧顺序；**真供应商 Key 未跑**
  - [ ] perf：未测（失败线：Agent 回合墙钟相对 P0 非流式 +10% 以内）
- [ ] 评审门槛：**需人看**——工具事件与文字流在会话里的呈现顺序
- [x] 实况（2026-12-01）：`pnpm typecheck` / `pnpm test`（hub 104 + web 20 + cli 15）/ `pnpm build` 全通过；Hub 实跑时 `tool` 帧先于终答 token，会话落 `user / event / assistant` 三条

### PR-P1-02 用量落盘与用量页

- [ ] 依赖：无
- [ ] 清单 ID：**G-03**（用量查看）、v1 **H-06**、总览表**序 18**；工作台落点按 **W-06**（用量进设置，不新开一级导航）
- [ ] 主要文件：`packages/hub/src/usage/store.ts`、`gateway/app.ts`（`/api/usage`）、`packages/web/src/dto/`、`src/api/usage.ts`、`src/services/usage.ts`、`src/views/settings/`
- [ ] 单一变更：内存用量计数改为**落盘 `dataDir/usage.json`**（原子写、保留上限），`/api/usage` 给出总量 + 按模型 / 按 Agent 聚合 + 最近记录；设置页新增「用量」只读标签页。
- [ ] 可见结果：跑几轮会话后重启 Hub，用量页数字与记录仍在。
- [ ] 验证
  - [ ] unit：`test/usage/store.test.ts`（往返、聚合、条数上限、清空）、`test/gateway/app.test.ts`、web `test/services/usage.test.ts`
  - [ ] live：重启 Hub 后数值保留（mock 流亦可验证落盘；真 Key 调用未跑）
  - [ ] perf：未测（失败线为单轮会话 +50% 墙钟）
- [ ] 评审门槛：只读标签，交互简单

### PR-P1-03 工作台运维自检（doctor）

- [ ] 依赖：无
- [ ] 清单 ID：**G-05**（Hub/CLI doctor）
- [ ] 主要文件：`packages/web/src/views/settings/`、`packages/web/src/api/health.ts`、`packages/hub/src/doctor/report.ts`、`packages/cli/src/doctor/runDoctor.ts`
- [ ] 单一变更：把 `/api/doctor` 与 CLI `doctor` 结果**在设置页可见**，并补齐 Hub 侧检查项（模型 Key、落盘文件、调度任务数、web dist、远程鉴权）。只读。
- [ ] 可见结果：连不上时管理员能看到是哪一项红。
- [ ] 验证
  - [ ] unit：`test/doctor/report.test.ts` 新检查项
  - [ ] live：故意去掉 `MELOBOX_TOKEN` 再开远程，页面显示鉴权项失败
  - [ ] perf：不适用
- [ ] 评审门槛：无需

### PR-P1-04 多供应商、模型参数与设置入口归并

- [ ] 依赖：无硬依赖（建议 PR-P1-02、PR-P1-03 已合）
- [ ] 清单 ID：总览表**序 6b**、**M-02**、**M-03**（生成参数）、**M-04**（测连）、**W-07**、**W-08**
- [ ] 主要文件：`packages/hub/src/settings/store.ts`、`models/openaiCompatible.ts`、`gateway/app.ts`、`packages/web/src/views/settings/`
- [ ] 单一变更：模型从「一家」变「多家并存 + 选当前」；可设常用生成参数；可点一次测连；把人设/性格入口并进 Agent 配置，去掉重复的独立「性格」标签（旧 `settings.json` 的 `persona` 字段继续读）。
- [ ] 可见结果：加两家供应商，切换后会话用新模型；测连返回明确成功/失败；设置里不再有第二条人设入口。
- [ ] 验证
  - [ ] unit：`test/settings/store.test.ts`（多供应商往返、旧单家迁移、温度范围）、测连端点（fake fetch）
  - [ ] live：真 Key 测连两家（未跑则只验失败态文案）
  - [ ] perf：不适用
- [ ] 评审门槛：**需人看**——供应商列表、测连反馈、Agent 页字段
- [ ] 说明：W-07 已落在设置 → Agent；W-08 经 PR #1 已进 Agent 表单，本 PR 只补**去掉重复入口**。

### PR-P1-05 工具开关与安全策略

- [ ] 依赖：PR-P1-04
- [ ] 清单 ID：**T-05**（工具可用集合开关）、**G-07**（安全策略配置 UI），与 P0 的 `commandGuard` / `urlGuard` 并存
- [ ] 主要文件：`packages/hub/src/tools/registry.ts`、`tools/agentTools.ts`、`config`/`settings`、`packages/web/src/views/settings/`
- [ ] 单一变更：管理员可关掉整类高危工具（如 `shell_exec`、`web_fetch`、`file_write`），回合注册工具时按开关过滤；关闭后 Agent 拿不到 schema。设置页展示只读守卫状态。
- [ ] 可见结果：关掉 `shell_exec` 后，Agent 回合工具列表里没有它。
- [ ] 验证
  - [ ] unit：注册表过滤、设置往返、`runTurn` 不再注入被禁工具
  - [ ] live：设置页关工具 → 会话里模型不再尝试 shell
  - [ ] perf：不适用
- [ ] 评审门槛：**需人看**——开关措辞要让非技术家庭成员看得懂风险

### PR-P1-06 MCP 服务器管理与运行时调用

- [ ] 依赖：PR-P1-05（统一工具策略）
- [ ] 清单 ID：**P-01**、**P-02**、**P-03**，保留 P0 的 **P-04** 任务薄门不动
- [ ] 主要文件：`packages/hub/src/mcp/**`（新增）、`tools/agentTools.ts`、`packages/web/src/views/settings/`
- [ ] 单一变更：共享空间保存一份 MCP server 配置；可启停、测连、看工具列表；启用 server 的工具进 Agent 回合注册表，受 PR-P1-05 约束。
- [ ] 可见结果：加一个本地 stdio server，测连出现工具名；Agent 模式能调用并留 `event`。
- [ ] 验证
  - [ ] unit：配置往返、mock server 握手与 `tools/list`、工具名冲突时拒绝
  - [ ] live：接真实 MCP server 跑一次工具调用（需外部进程，未跑则标注）
  - [ ] perf：未测（`tools/list` 有缓存；失败线 +10% 回合墙钟）
- [ ] 评审门槛：**需人看**——MCP 面板表单与错误提示

### PR-P1-07 SkillHub 与外装技能

- [ ] 依赖：无硬依赖（`POST /api/skills/import` 在 P0 已存在）
- [ ] 清单 ID：**S-03**、**S-05**、**S-06**
- [ ] 主要文件：`packages/hub/src/skills/store.ts`、`skills/hubSource.ts`（新增）、`gateway/app.ts`、`packages/web/src/views/skills/`
- [ ] 单一变更：技能库从「只能播种与启停」变成「导入 / 搜索安装 / 删除 / 看版本」；`SKILL.md` 带 `config` schema 时展示配置表单。
- [ ] 可见结果：导入后出现在技能库并显示版本；删除后不再出现于列表与 Agent 勾选。
- [ ] 验证
  - [ ] unit：导入校验失败文案、版本解析、删除后绑定裁剪、源搜索（fake fetch）
  - [ ] live：真实源安装（需网络；未跑则标注）
  - [ ] perf：不适用
- [ ] 评审门槛：无需（失败要有明确原因）

### PR-P1-08 运行时远程令牌与工作区路径

- [ ] 依赖：PR-P1-05（安全页落点）
- [ ] 清单 ID：**G-02**、**G-04**、**G-06**
- [ ] 主要文件：`packages/hub/src/config.ts`、`settings/store.ts`、`gateway/app.ts`、`packages/web/src/views/settings/`
- [ ] 单一变更：远程访问开关与令牌可在设置里改（默认关），保存后**热生效**；工作区根路径可配（重启生效，改前校验可写）；环境变量仍作初始值。
- [ ] 可见结果：开启并设令牌后，无令牌 401、带令牌 200，不需重启。
- [ ] 验证
  - [ ] unit：`requiresAuth` 随设置变化、401/200、令牌不回显、路径校验
  - [ ] live：手机浏览器带令牌访问
  - [ ] perf：不适用
- [ ] 评审门槛：**需人看**——令牌输入与「已开启」状态

### PR-P1-09 会话内工具轨迹与附件展示

- [ ] 依赖：建议 PR-P1-01 已合（同改 `SessionChatPane`）
- [ ] 清单 ID：**C-06**（工具/技能调用展示）、**C-07**（附件上传；接口 P0 已有，缺会话内展示）
- [ ] 主要文件：`packages/hub/src/sessions/`、`packages/web/src/views/sessions/SessionChatPane.vue`、`src/dto/sessions.ts`
- [ ] 单一变更：把 `event` 消息渲染成**工具调用轨迹卡**（工具名 + 入参摘要 + 结果摘要，可折叠），附件显示为消息上的文件条（图片可预览）。不引入完整 Timeline 面板。
- [ ] 可见结果：Agent 调 `wiki_write` 后出现「wiki_write ✓」卡片；发图片后消息带缩略图。
- [ ] 验证
  - [ ] unit：轨迹解析（成功/错误/截断）、附件随消息持久化与重载
  - [ ] live：工作台真跑一轮带工具与附件的会话
  - [ ] perf：不适用
- [ ] 评审门槛：**需人看**——折叠层级与移动端窄屏表现

### PR-P1-10 CLI 云 ASR / TTS

- [ ] 依赖：无（复用 P0-05 的 `AsrEngine` / `TtsEngine` 接口）
- [ ] 清单 ID：**V-08**、v1 **V-07**
- [ ] 主要文件：`packages/cli/src/voice/cloudAsr.ts`、`cloudTts.ts`（新增）、`createPipeline.ts`（当前 `backend=cloud` 直接抛「属 P1」）、`config.ts`、`config/*.example.json`、doctor
- [ ] 单一变更：`backend=cloud` 可用 OpenAI-compatible 音频端点；缺 Key 或端点明确报错，`fallbackToStub` 仍可回退；doctor 报告云端点。默认仍本地。
- [ ] 可见结果：配置云端点后 `say` 走云 TTS；断网报错清楚。
- [ ] 验证
  - [ ] unit：fake fetch 往返、缺 Key 抛错、回退、doctor 输出
  - [ ] live：真实云 Key（未跑则标注）
  - [ ] perf：未测（失败线 +2s/次）
- [ ] 评审门槛：无需

### PR-P1-11 知识库编辑器体验

- [ ] 依赖：无
- [ ] 清单 ID：**K-04**
- [ ] 主要文件：`packages/web/src/views/wiki/WikiPage.vue`、`packages/hub/src/gateway/app.ts`（`PATCH`/`DELETE`）、`packages/hub/src/wiki/store.ts`
- [ ] 单一变更：条目可点开编辑、可删除、写入前有 Markdown 预览；不引入 Wiki Compiler。
- [ ] 可见结果：改笔记不必重新输入 slug；删除后列表消失。
- [ ] 验证
  - [ ] unit：`wiki/store.test.ts` 的更新/删除、网关 404
  - [ ] live：手机浏览器编辑一条
  - [ ] perf：不适用
- [ ] 评审门槛：无需

---

## 4. 文档随代码更新（每 PR 自带）

各 PR 合入时勾选：

- [ ] 更新 [p0-产品功能与现状.md](../requirements/p0-产品功能与现状.md) §3 对应行（逐项，不整段翻）
- [ ] 更新 [countbot-功能对齐清单.md](../requirements/countbot-功能对齐清单.md) 对应行的对齐态/优先级注记
- [ ] 改 README「当前进度」，禁止超前宣称（未跑 live 的写「未跑」）
- [ ] 架构 §10 保持「目标里程碑」口径，未交付不写成已交付

---

## 5. 仍未证明的事项

- 真供应商（OpenAI / DeepSeek 等）在流式工具调用上的增量格式差异（有的把 `tool_calls` 一次给全，有的逐片给），需真 Key 验证一轮。
- 多家供应商并存后，路由小模型是否也按供应商绑定（v1 未定，先跟随当前供应商）。
- MCP server 传输形态优先级（stdio 优先，HTTP 后补）与超时策略。
- 云 ASR/TTS 与本地引擎切换是否需要在工作台可见（当前只读 CLI 配置）。
- 工具开关与 Agent 技能绑定的优先级关系（全局关 > Agent 绑）。
- 用量落盘在 NAS 上的写入频率是否要改成批量刷盘。

---

## 6. 修订记录

| 日期 | 说明 |
|------|------|
| 2026-12-01 | 初稿。十个 PR，依赖图，unit/live/perf 与评审门槛 |
| 2026-12-01 | 操作者调整本轮优先目标：先交「Agent chat 能对接 AI」。新增 PR-P1-01（Agent 回合真流式），其余顺延一号。实测确认 Hub 的 HTTP 链路本来通，阻塞在 Agent 模式非流式与工具轮中间文本被丢弃 |
| 2026-12-01 | PR-P1-01 落地：`streamStep`、流式工具环、`tool` 事件、前端按序渲染。typecheck/test/build 通过；live 只跑本地兼容端点，真供应商未跑 |
