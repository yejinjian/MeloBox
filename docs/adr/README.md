# Architecture Decision Records

| ADR | 标题 | 状态 |
|-----|------|------|
| [0001](0001-hub-cli-voice-separation.md) | 听筒与中枢分离，语音栈仅属 CLI | accepted |
| [0002](0002-endpoint-whisper-piper.md) | 端侧默认 faster-whisper / Piper，中枢不接音频 | accepted |
| [0003](0003-single-shared-space.md) | 全家共享单空间，非多租户 | accepted |
| [0004](0004-openai-compatible-first.md) | LLM 仅保证 OpenAI-compatible 为第一协议 | accepted |
| [0005](0005-reminder-agent-run-dual-entry.md) | 调度两类 Job，Skill 与 MCP 双入口 | accepted |
| [0006](0006-reminder-broadcast-online.md) | 提醒默认广播在线听筒 | accepted |
| [0007](0007-single-cli-profile-control-port.md) | 单一 melobox-cli，profile/config 与本机控制口 | accepted |
| [0008](0008-hub-scheduler-sse-delivery.md) | 中枢拥有调度时钟，听筒经 SSE 收投递 | accepted |
| [0009](0009-hub-sqlite-personalities.md) | Hub 以 SQLite 承载结构化配置（性格与会话） | accepted |
