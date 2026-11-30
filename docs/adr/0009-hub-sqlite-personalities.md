---
status: accepted
date: 2026-11-30
---

# Hub 以 SQLite 承载结构化配置（性格与会话）

## Decision

**中枢在 `dataDir/melobox.db` 使用 SQLite（schema v2）。`personalities` 与 `sessions`/`messages` 同库：性格先行已落，会话消息在本分支一并迁入并完成从 `sessions.json` 的一次性迁移。**

驱动选用同步 `better-sqlite3`。内置性格以代码种子写入，表空才播种；之后以库为准，允许自建性格行。`SessionsStore` 改读 SQLite，启动时若 `sessions` 表为空且 `sessions.json` 可读，则在一个事务里导入并把原文件改名 `sessions.json.migrated`；表里已有行则跳过，重复 bind 不会插入第二份。

## Context

技术设计允许「本地 SQLite 或文件」。P0 用 JSON 落地调度与 Agent。CountBot 性格在表里；用户要求性格进 DB，历史消息随后也进 DB。一次迁完会拖垮可验证单位。

## Options considered

- **SQLite 分期：先性格、后消息**（采纳）：底座一次引入，业务面可分 PR 验收
- **性格继续挂 agents.json 静态表**：实现最短 — 与「性格用 DB 设置」及后续消息入库方向冲突
- **本 PR 性格+消息同迁**：终态干净 — diff 过大，失败面混杂

## Consequences

- Hub 启动时打开/迁移 `melobox.db`；性格 CRUD 与注入读库
- Agent 仍可暂存 `agents.json`，但通过 `personalityId`（及可选 `customPersonality`）引用库内性格
- `sessions` / `messages` 已迁入同一库；`sessions.json` 在迁移成功后改名 `sessions.json.migrated`，不再作为运行时存储
- 消息侧 JSON 已淘汰；调度与 Agent 配置仍各自落 `scheduler.json` / `agents.json`（见各自 ADR）
- 重评触发：需要多机共享库或改为嵌入式以外的存储
