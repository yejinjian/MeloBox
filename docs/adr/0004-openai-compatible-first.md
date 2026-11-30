---
status: accepted
date: 2026-11-26
---

# LLM 仅保证 OpenAI-compatible 为第一协议

## Decision

**中枢 LLM 客户端以 OpenAI-compatible HTTP 为唯一承诺的第一协议；多端点、多 Key 配置，不在 v1 保证各厂商专有 SDK 对等能力。**

## Context

家庭用户会换供应商与本地网关。保证一种协议即可覆盖大多数兼容层（云与本地代理）。为每家厂商接原生 SDK 会拖垮中枢与设置页。

## Options considered

- **只保证 OpenAI-compatible**（采纳）：实现与配置面最小 — 厂商特有能力（如某些 tool 扩展）可能不可用
- **多厂商官方 SDK 并列**：能力最全 — 依赖膨胀、行为不一致
- **自研统一抽象再适配所有协议**：长期优雅 — v1 过早，缺少真实第二协议需求

## Consequences

- 设置与用量按「兼容端点」建模；文档写明非兼容供应商需自备代理
- Agent 工具调用语义以该协议能表达的范围为上限
- 重评触发：出现必须支持且无法经兼容层完成的第二主流协议
