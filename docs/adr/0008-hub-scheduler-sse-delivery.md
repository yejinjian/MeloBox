---
status: accepted
date: 2026-11-27
---

# 中枢拥有调度时钟，听筒经 SSE 收投递

## Decision

**定时任务由中枢到点开火；听筒通过 SSE 长连接接收 delivery 并在 TTS 后 HTTP ack。在线判定为 SSE + ping 保活；`*online` 排除关 TTS 的端；离线 30 分钟重试窗；宕机每个任务最多补跑一次。SSE 完全替换 heartbeat 拉 pending。**

## Context

家庭听筒会休眠/离线，`agent_run` 必须在中枢跑模型与会话。若 CLI 本地定时，易漏跑、多端抢跑，且与通知中心权威日程分裂。投递需要低延迟，但中枢反连听筒控制口在 NAT/休眠下脆弱。

## Options considered

- **中枢时钟 + 听筒 SSE 拉连接推送**（采纳）：权威日程在中枢；听筒建连即可收；保活即在线
- **CLI 本地 cron 再调中枢**：听筒离线即丢点；多端时钟难对齐
- **中枢时钟 + heartbeat 轮询**：可行但延迟与双轨在线真相差；已由 SSE 取代
- **中枢反连推送到控制口**：家庭网络与休眠场景失败面大

## Consequences

- job 成功与 TTS 播出解耦：周期推进不堵在听筒；播出成败看 delivery / 通知中心
- 关 TTS 的端不计入 `*online`，显式 `clientId` 仍可投递
- 长宕机只补最近一次，避免连环补响；可能丢掉更早漏点
- 重评触发：需要端上离线本地闹钟且不依赖中枢时
