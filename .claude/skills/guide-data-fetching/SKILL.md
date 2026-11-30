---
name: guide-data-fetching
description: 规范客户端数据访问, 均强制 UI→services→api→http。用于接 API、鉴权、探活、Pinia 拉数、重构数据层。
---

# 数据获取规范

动手写客户端 `{client}/src/**` 且可能请求后端前：**必须先读本 SKILL**。需要写法样本时再读 `references/`。不要把本仓路径写进新代码的落点规则。

分层纪律以本 skill 为准；活代码若违反四层，改代码、不改 skill。HTTP client 导出名、schema/path 符号、import alias、契约落在哪个包：**跟活代码**，不要从本文或 ADR 发明调用方式。ADR / 架构文档不当本 skill 的依据。

## 管辖

| 范围 | 本 skill |
| --- | --- |
| 正在改的、面向用户的客户端包 `{client}`：其 `src/**` 只要发业务 HTTP | **管** |
| 这次为接接口而改的契约落点（独立包或 `{client}` 内，跟先例） | **管** |
| HTTP API 服务端、后台 worker、设计稿、架构文档的实现 | **不管** |

易漏：store action、组合函数、壳层——只要在 `{client}/src/**` 发业务请求，就不能跳过 services。

## 动手前

读**本层最近已有文件**（同模块优先；没有则任一同层最近文件）。签名、helper 名、schema 名以读到的为准。

## 分层（强制）

相对 `{client}` 包根。已有文件名不同则跟已有的；**新建**按下面落。

```text
页面 / 组合函数 / store / 壳层 ──→ src/services/<module>.ts ──→ src/api/<module>.ts ──→ src/lib/http.ts
```

（Vue 里组合函数即 composable、store 即 Pinia；不当硬依赖。）

| 层 | 路径 | MUST | 禁止 |
| --- | --- | --- | --- |
| Request | `src/lib/http.ts` | 业务请求只走这里导出的 client | 业务 path、契约 schema、视图层 |
| API | `src/api/<module>.ts` | path 来自集中常量；用 http client 发单接口 | 视图层、编排、裸 `fetch`、另起 HTTP 库 |
| Services | `src/services/<module>.ts` | 只调 `src/api/**`；编排、映射 UI 形态 | 直接打 http client、视图层、toast/modal、路由跳转 |
| UI | 页面、组合函数、store、壳层 | 只调 `src/services/**`；loading / 错误提示 | import `src/api/**`、直接打 http client、裸 `fetch` |

`src/api/<module>.ts` 与 `src/services/<module>.ts` **成对同名**。多接口编排（含并行）放在该 module 的 services 里。services **不可跳过**。

## 契约与校验

- **先契约，再写 api / services。** 新业务 JSON 先有 schema；API path 来自集中常量，api / services 不拼业务 URL。
- **落点**：看 `{client}` 里已有 `src/api/**` 的 import，契约在哪跟哪。没有先例：默认 `{client}/src/paths.ts` 与 `{client}/src/dto/`，**不**为了本 skill 新建独立共享包。导出方式对齐该落点已有写法。
- 枚举：若已有 domain 包在管，从那里引，不在契约层再写一套。
- 业务 JSON 必须走 HTTP client 上**带 schema 运行时校验**的导出（导出名读活代码）。无校验 JSON 只允许与现有测试/基础设施同等的**非业务**先例，不能当接接口的快捷方式。
- 非 JSON / 空 body：用 HTTP client 已有的对应导出，不要为了校验硬走 JSON。

## Request 层改动

接业务时**默认不改** `{client}/src/lib/http.ts`。先用已有导出。仅当已有导出和已有 `src/api/**` 都无法表达时，才改 HTTP client，并让它对应的测试跟上。禁止裸 `fetch` 或新 HTTP 库。

## 实现顺序

1. 契约：schema + path（若新接口）+ 对应测试跟上 + 已有导出方式
2. `{client}/src/api/<module>.ts`
3. `{client}/src/services/<module>.ts`（**不可跳过**）
4. 页面 / 组合函数 / store / 壳层只调 services
5. 跑被改包 `package.json` 里已有的 `test` 与 `typecheck`（有则跑；脚本名以文件为准）

## 测试

改了契约或 HTTP client，让对应测试跟上。跑被改包已有的 `test` 与 `typecheck`。本 skill **不**规定测试怎么写、放在哪。

## 交付前自检

- [ ] 无裸 `fetch` / 另起 HTTP 库打业务 API
- [ ] 接口在成对的 `src/api/<module>.ts`
- [ ] 编排在成对的 `src/services/<module>.ts`
- [ ] UI / 组合函数 / store / 壳层未直接 import `src/api/**`、未直接打 http client
- [ ] services 未直接拼业务 URL（走集中 path 常量）
- [ ] 业务成功响应经 schema 运行时校验；若走无校验 JSON，有与现有先例同等的理由
- [ ] 改了契约则契约侧测试已跟上；改了 HTTP client 则其测试已跟上
- [ ] api / services 无视图层、toast/modal、路由跳转
- [ ] 未改 HTTP client，或已让对应测试跟上
- [ ] 已跑被改包 `package.json` 中已有的 `test` 与 `typecheck`
- [ ] 任务开始前已读本 SKILL；需要写法时已读 `references/` 与本层最近已有文件

## 样本

- 单接口 API：[references/api.ts](references/api.ts)
- 编排与 UI 形态：[references/service.ts](references/service.ts)
- 响应 schema：[references/dto.ts](references/dto.ts)
- path 常量形状：[references/paths.ts](references/paths.ts)
