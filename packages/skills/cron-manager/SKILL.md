---
name: cron-manager
description: 管理中枢定时任务：创建/列表/启停/改 cron/重试/立即执行/删除。当用户要设定时、改闹钟、查看任务、关掉提醒时使用。
version: 0.1.0
always: false
---

# 定时任务管理

通过工具 `tasks_*` 或 HTTP `/api/jobs` 管理调度。

## 何时用

- 创建 / 修改 / 列出 / 启停 / 删除定时任务
- 用户提到 cron、每天几点、工作日、立即跑一次、关掉某个提醒

## 任务字段

| 字段 | 说明 |
|------|------|
| type | `reminder`（到点播报）或 `agent_run`（到点跑 Agent） |
| title / text | 名称；reminder 文案或 agent_run prompt |
| schedule | `once` / `daily` / `weekdays` / `weekly` / `cron` |
| sessionId | 可选，关联会话 |
| enabled | 默认 true；false 时 due 扫描跳过 |
| maxRetries / retryIntervalSec | 失败重试 |
| deleteOnSuccess | 成功后硬删（适合一次性） |
| linkContext | agent_run 是否关联会话上下文 |

### schedule 示例

- 一次：`{ "kind": "once", "at": "2026-11-27T01:00:00.000Z" }`
- 每天：`{ "kind": "daily", "hour": 8, "minute": 0 }`
- 工作日：`{ "kind": "weekdays", "hour": 9, "minute": 30 }`
- cron：`{ "kind": "cron", "expr": "0 9 * * 1-5" }`（5 段：分 时 日 月 周）

## 工具

1. `tasks_create` — 创建
2. `tasks_list` — 列表
3. `tasks_update` — 改标题/文案/schedule/enabled/重试等
4. `tasks_cancel` — 软取消（保留记录）
5. `tasks_delete` — 硬删除

HTTP 另有：`POST /api/jobs/:id/run` 立即执行；`POST /api/jobs/:id/cancel` 软取消；`DELETE /api/jobs/:id` 硬删。

## CLI

```bash
melobox-cli jobs list --hub http://127.0.0.1:8787
melobox-cli jobs create --type reminder --title 开会 --text 该开会了 \
  --cron "0 9 * * 1-5" --hub http://127.0.0.1:8787
melobox-cli jobs run <id> --hub ...
melobox-cli jobs enable|disable <id> --hub ...
melobox-cli jobs delete <id> --hub ...
```

## 行为约束

- 优先用结构化 schedule；cron 须合法 5 段
- 确认时回报：标题、下次执行、是否启用、任务 id
- 删除前向用户确认；软取消用 `tasks_cancel`
