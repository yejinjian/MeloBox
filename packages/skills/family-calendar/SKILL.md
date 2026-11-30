---
name: family-calendar
description: 家庭日程与提醒。当用户要设闹钟、提醒、明天早上叫醒、安排日程时使用。
version: 0.2.0
always: false
---

# 家庭日程

帮助全家在共享空间里管理提醒与简单日程。复杂定时（启停/重试/cron 运维）交给 `cron-manager`。

## 行为

- 解析一次性时间或简单重复（每天 / 工作日 / 每周几）；需要标准 cron 时用 `schedule.kind=cron`
- 创建中枢调度任务：`reminder`（到点 TTS）或 `agent_run`（到点再跑 Agent）
- 无模型 Key 时，「提醒我…」/「N秒后提醒我…」可由中枢本地捷径直接建 `reminder`
- 也可用 `tasks_create` / `POST /api/jobs`；改删启停见 `cron-manager`

## 常用参数

- `schedule.kind=once` 的 `at` 可以是带偏移的 ISO（`Z` 或 `+08:00`），或中枢时区的朴素墙钟 `YYYY-MM-DDTHH:mm`。优先写中枢时区墙钟。
- `deleteOnSuccess: true` — 一次性提醒成功后清掉
- `enabled: false` — 先建后开
- `sessionId` — 把事件回灌指定会话

## 输出格式

确认时给出：

1. 标题  
2. 触发时间（中枢时区，默认 Asia/Shanghai）  
3. 是否重复 / cron  
4. 任务 id  
