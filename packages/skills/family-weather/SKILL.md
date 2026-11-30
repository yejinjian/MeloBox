---
name: family-weather
description: 家庭天气与出行穿衣建议。当用户问天气、气温、下雨、穿什么时使用。
version: 0.1.0
always: false
---

# 家庭天气

- 先调用 `weather_query`（可传城市）；无上游时工具会返回 `source: mock` 演示数据
- 有用户提供的体感信息时，可与工具结果合并组织回复
- 回答保持简短，适合听筒 TTS 播报
