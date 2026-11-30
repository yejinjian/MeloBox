# MeloBox

家庭局域网内部署的共享 AI Agent 中枢：中枢跑推理与工作台，听筒端负责唤醒与听说。

## Language

### 部署与端

**中枢 (Hub)**：
独立常开机器上的 Node 服务进程，提供 API、Web 工作台与 Agent 运行时；不采集麦克风。
_Avoid_：服务端（过泛）、CountBot 服务器

**听筒端**：
运行 CLI、负责唤醒/采音/ASR/TTS 的设备（桌面 sidecar 或 NAS 无头）。
_Avoid_：客户端（易与 UI 混淆）、中枢机上的麦克风服务

**CLI (`melobox-cli`)**：
听筒能力的唯一二进制；NAS 无头与 Tauri sidecar 完全复用，仅 `--profile` / 配置不同。
_Avoid_：agent CLI、终端聊天客户端、sidecar 专用分叉

**控制口**：
CLI 在本机 `127.0.0.1` 上开放的 TCP 管理接口（status/reload/say）；不进局域网。
_Avoid_：Hub API、stdout 协议

**工作台**：
中枢托管的 Web UI；浏览器与 Tauri WebView 共用。导航：会话 · 定时任务 · 通知 · 技能库 · 知识库 · 设置。
_Avoid_：管理后台（只是其中一部分）、App 首页

**知识库**：
工作台对 Wiki 的产品名；底层仍是 Wiki 条目读写与检索。
_Avoid_：独立向量库产品、企业知识中台

### 空间与身份

**共享空间**：
全家共用的唯一工作区，会话/技能/Wiki/配置不按成员隔离。
_Avoid_：租户、多用户工作区、家庭账号

**管理员**：
能改模型、技能源、远程访问与危险工具策略的控制角色（v1 令牌级，非企业 RBAC）。
_Avoid_：租户管理员、超级用户（CountBot 语境）

### Agent 与路由

**Agent**：
带人设、性格、技能与工具策略的可执行助手实例。
_Avoid_：机器人、Bot（产品名除外）

**人设 (persona)**：
Agent 的职责与边界描述，注入系统提示的身份段。
_Avoid_：性格（说话风格）、系统提示全文

**性格 (personality)**：
说话风格预设（或自建），存在中枢 SQLite；Agent 引用其 id，与人设分开注入。
_Avoid_：人设、全局唯一语气（每个 Agent 可不同）

**路由器 (Router)**：
把入站文本分派到某个 Agent 的组件：规则 → 小模型 → 默认 Agent。
_Avoid_：意图识别服务、Gateway（易与 HTTP 网关混淆）

**后台接会话**：
Agent 被选中后只恢复/继续会话并执行，不抢桌面窗口焦点。
_Avoid_：唤起（易被理解成拉起 UI）、唤醒（专指语音关键词）

**Agent 模式 / 对话模式**：
同一会话内两种上下文装配：前者含工具与 skill，后者精简且不注入工具。
_Avoid_：专家模式、简单模式

### 语音

**唤醒**：
听筒端检测到关键词后开始采集有效语音的过程。
_Avoid_：热词（可作实现细节）、Hey

**ASR**：
端上语音转文字；v1 默认 faster-whisper，可切云。
_Avoid_：全局 ASR（易误解为中枢转写）

**TTS**：
端上文字转语音播出；v1 默认 Piper，可切云、可关。
_Avoid_：朗读、播报引擎（过泛）

### 调度与任务闭环

**reminder**：
到点向听筒投递提醒文案/TTS 的调度任务；默认不自动再跑模型。
_Avoid_：闹钟任务（口语可，正式文档用 reminder）、Cron（特指 agent_run 或表达式）

**agent_run**：
到点按预定 Agent 与 prompt 执行的调度任务；对齐 CountBot Cron 的「再跑 Agent」。
_Avoid_：后台 Task（CountBot 异步会话执行器）、定时脚本

**调度时钟**：
中枢 `SchedulerRunner` 拥有到点判定与开火；听筒不跑本地 cron。
_Avoid_：CLI 定时器、端上闹钟调度器

**听筒事件流**：
听筒与中枢之间的 SSE 长连接：推送 delivery、ping 保活续约在线；播完后仍 HTTP ack。
_Avoid_：heartbeat 轮询拉 pending、中枢反连听筒控制口

**回灌会话**：
任务触发或完成后，向原 Agent 会话追加事件/结果摘要；默认开启，reminder 只记账不强制推理。
_Avoid_：回调、webhook（非本语境）

**通知中心**：
中枢侧投递记录与离线兜底列表；工作台可查看，不依赖听筒在线。
_Avoid_：系统通知（OS 级）、IM 推送
