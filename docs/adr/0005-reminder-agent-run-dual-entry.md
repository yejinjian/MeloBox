---
status: accepted
date: 2026-11-26
---

# 调度两类 Job，Skill 与 MCP 双入口

## Decision

**统一 Scheduler 只承载 `reminder`（到点投递/TTS，默认不再跑模型）与 `agent_run`（到点按 Agent+prompt 执行）；创建经同一后端，对外提供 Skill 与 MCP `tasks` 双入口。**

## Context

对齐 CountBot 的可调度能力，但家庭侧要把「闹钟提醒」与「定时再跑 Agent」分开，避免所有到点任务都烧 LLM。创建路径既有对话 skill（如 `family-calendar`），也有工具/MCP，需共用一套 Job 模型。

## Options considered

- **两类 Job + Skill/MCP 同后端**（采纳）：语义清楚、入口不分裂存储 — 调用方需选对 type
- **单一 CronJob 到点一律跑 Agent**：与 CountBot 更像 — 简单提醒浪费模型且延迟不可控
- **提醒走系统闹钟、Agent 另套调度**：实现隔离 — 双套时间规则与通知中心，难统一回灌

## Consequences

- 词表固定 `reminder` / `agent_run`；口语「闹钟」文档仍落 reminder
- v1 不对模型直曝完整 cron；结构化 once/daily/weekdays/weekly
- 重评触发：需要第三类到点语义（如纯 webhook）且无法归入现有两类
