---
status: accepted
date: 2026-11-30
---

# Hub 以 SQLite 承载结构化配置，性格先行

## Decision

**中枢在 `dataDir/melobox.db` 使用 SQLite。Phase 1 只落 `personalities`（及 Agent 对性格的引用）；会话消息仍用 `sessions.json`，Phase 2 再迁入同一库。**

驱动选用同步 `better-sqlite3`。内置性格以代码种子写入，表空才播种；之后以库为准，允许自建性格行。

## Context

技术设计允许「本地 SQLite 或文件」。P0 用 JSON 落地调度与 Agent。CountBot 性格在表里；用户要求性格进 DB，历史消息随后也进 DB。一次迁完会拖垮可验证单位。

## Options considered

- **SQLite 分期：先性格、后消息**（采纳）：底座一次引入，业务面可分 PR 验收
- **性格继续挂 agents.json 静态表**：实现最短 — 与「性格用 DB 设置」及后续消息入库方向冲突
- **本 PR 性格+消息同迁**：终态干净 — diff 过大，失败面混杂

## Consequences

- Hub 启动时打开/迁移 `melobox.db`；性格 CRUD 与注入读库
- Agent 仍可暂存 `agents.json`，但通过 `personalityId`（及可选 `customPersonality`）引用库内性格
- Phase 2 将 `sessions` / `messages` 迁入同一库，并淘汰消息侧 JSON
- 重评触发：需要多机共享库或改为嵌入式以外的存储
