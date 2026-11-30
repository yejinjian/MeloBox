# M5 验收清单

## 远程访问

- [ ] 默认 `MELOBOX_REMOTE_ACCESS` 未开时，局域网可直接调 `/api/*`
- [ ] 开启远程且配置 `MELOBOX_TOKEN` 后，无 Bearer 返回 401
- [ ] `/api/health`、`/api/doctor` 在开启远程时仍可不带令牌访问
- [ ] CLI / 工作台在带 `--token` 或同源代理下可正常对话

## Doctor

- [ ] `GET /api/doctor` 返回 `ok` + checks（bind / skills / llm / remoteAccess / scheduler / webDist 等）
- [ ] `melobox-cli doctor --hub http://…` 能汇总控制口与中枢报告

## Hub 托管工作台

- [ ] `pnpm build:web` 后只起 Hub，`GET http://<hub>:8787/` 返回工作台 HTML
- [ ] 同源下工作台可调 `/api/health`（`webDist: true`）

## 调度与通知中心

- [x] 工作台可创建「N 秒后 reminder」、看到任务列表与状态（2026-11-26 浏览器过一眼）
- [x] 可建 `agent_run`、可编辑目标听筒（同次）
- [ ] 可取消 active 任务（UI 有按钮，未点）
- [ ] 通知中心能看到离线兜底 / 已投递记录

## 闹钟闭环（E2E）

- [x] 到点：Scheduler tick 触发 reminder（工作台「live冒烟」变为 completed）
- [ ] 听筒离线：写入通知中心「无在线听筒」+ orphan 投递
- [ ] 听筒 SSE 上线：冲刷/接收 pending delivery，TTS 后 ack
- [ ] 指定 `sessionId` 时会话出现 `【reminder】到点` 事件消息

自动化覆盖：`packages/hub/test/scheduler/alarm.e2e.test.ts`。

## Agent 配置与路由（PR-07）

- [x] 设置 → Agent：可创建并勾选技能（「验收笔记侠」仅 `family-notes`）
- [x] 设置 → 模型：可见「路由小模型」独立字段
- [x] inbound 最长关键词命中自定义 Agent（`记笔记` / `备忘录` → 验收笔记侠）
- [ ] 有 Key 时小模型三级路由 live

## NAS

- [ ] 按 [nas-systemd.md](./nas-systemd.md) 拉起 Hub + CLI unit
- [ ] `systemctl status` 正常；doctor 全绿
