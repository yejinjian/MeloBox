---
status: accepted
date: 2026-11-26
---

# 单一 melobox-cli，profile/config 与本机控制口

## Decision

**只发布一个 `melobox-cli` 二进制；桌面 sidecar 与 NAS 无头完全复用，差异仅 `--profile` + `--config`。本机管理经仅绑定 `127.0.0.1` 的 TCP 控制口（status/reload/say）；Tauri 经该口协作，不用 stdout 行协议作主控制通道。**

## Context

在 ADR-0001 的职责分离之上，还需钉死「如何部署与本机管控」。分叉两套二进制或靠「有无显示器」猜角色，都会造成行为漂移与打包分叉。Tauri 需要健康检查与测麦，stdout 协议脆弱且难与 doctor 共用。

## Options considered

- **单一二进制 + profile/config + 127.0.0.1 控制口**（采纳）：一份产物、显式角色、本机安全管控 — 控制口协议需版本化
- **desktop / nas 两个二进制**：可各自瘦身 — 双 CI、双缺陷面
- **stdout/stdin 行协议给 Tauri**：实现快 — 易碎、难复用 doctor、与守护进程生命周期耦合紧
- **控制口绑局域网**：远程运维方便 — 扩大攻击面，与「控制口不进局域网」词表冲突

## Consequences

- 业务面（Hub 文本/WS/reminder）与控制面（本机 TCP）必须分清；词表「控制口」≠ Hub API
- 部署文档与 doctor 都以同一控制口为准
- 重评触发：出现必须远程管控听筒且不能经 Hub 转发的硬需求
