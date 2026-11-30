---
status: accepted
date: 2026-11-26
---

# 端侧默认 faster-whisper / Piper，中枢不接音频

## Decision

**v1 默认 ASR 为端侧 faster-whisper、TTS 为端侧 Piper；中枢永不强制经手音频流，云 ASR/TTS 仅作可切换备选。**

## Context

设计目标要求默认可离线听说。音频若上中枢，与 ADR-0001 冲突，且加重家庭单机隐私与带宽负担。需在「本地方便」与「引擎可替换」之间定默认实现。

## Options considered

- **端侧 faster-whisper + Piper，接口可换云/原生**（采纳）：离线默认、对外只暴露 `transcribe`/`speak` — Python worker 打包成本高
- **中枢集中转写/合成**：运维单一 — 违背听麦分离，局域网音频常开
- **v1 即 whisper.cpp 等纯原生**：无 Python 依赖 — 当时验证未完成，接口可后换但不定死实现

## Consequences

- CLI 需管理 whisper worker（venv 或打包进程）；doctor 需覆盖该依赖
- 云切换只改配置/适配器，不改 Hub 协议
- 重评触发：原生引擎验证通过且打包显著更简单时可替换默认实现（保留同一接口）
