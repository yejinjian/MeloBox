---
name: encore-layers
description: >-
  本仓 Encore API 的分层约定：服务根 src、controller / services / repositories、
  模块级单例、shared DTO 与错误体。改 packages/api 的端点、service、repository、
  Gateway，或提到 controller、encore.service、分层时使用。
---

# API 分层

改 `packages/api` 的端点或分层前先读本 skill。Encore 官方端点写法仍看 `encore-api` / `encore-auth` / `encore-database`，不要把本仓目录写进那些通用 skill。

## 服务根

- Encore 服务目录是 `packages/api/src`。`src/encore.service.ts` 里 `new Service("api")`。
- `database.ts` 与 `drizzle/` 同在 `src/`。迁移路径不能含 `..`。`src/encore.service.ts` 引入 `database.ts`。
- 不再使用包内的 `coco/` 或 `src/handlers/`。

## 目录

```text
src/controllers/{domain}.ts
src/services/{domain}.ts
src/repositories/{domain}.ts
src/http.ts          # Zod 解析、runHandler、castEncore
src/auth/gateway.ts  # authHandler + Gateway
src/auth/session.ts
src/database.ts      # SQLDatabase；迁移路径 ./drizzle
src/drizzle/         # SQL 迁移
src/db               # getDb() 懒加载 drizzle
```

文件名不带 `.controller` / `.service` / `.repository` 后缀。角色由目录表达。

## Controller

- 文件里直接 `export const ... = api(...)`，需要登录的端点带 `auth: true`，用 `getAuthData()`。
- 入参用 `@cocoTrack/shared` 的 Zod schema（`parseBody` / `parseQuery`）。失败抛 `HttpError`，由 `runHandler` 收成 `{ error: { code, message }, status }`。
- 成功响应是 shared 的资源 DTO。不要用 `{ success, result }` 信封，也不要把失败一律收成 `APIError.aborted`。
- Controller 调 service，不写 SQL。

## Service

- `export const TasksService = { ... }` 这种具名模块级对象。不使用 class，也不 `export default`。只放对外业务方法。只在本文件使用的 helper 写成文件内函数，不挂在导出对象上。
- 只做编排。Drizzle 在 repository。
- 从 `getDb()` 取连接。事务由 service 开启，把 `tx` 作为 executor 传给 repository。
- 短信、验证码仓库、JWT 在方法调用时从 `env` / `notify` / `store` 读取，不在 import 时读，也不再集中 `getDeps()`。

## Repository

- `export const TasksRepository = { ... }`。方法第一个参数是 `DbExecutor`（连接或事务）。
- 独占 Drizzle 查询。

## 测试

- `src/controllers/**` 与 `src/services/**` 是强制测试目录。Controller 覆盖成功、校验失败、错误体映射。
- 单测用 `vi.mock` 替换 repository（以及 auth 用到的 env / notify / store）模块。
- 集成测试在调用 `getDb()` 前 `setSqlConnectionString(DATABASE_URL)`。
- Vitest 不加载 Encore 原生 runtime；`encore.dev/api` 与 `~encore/auth` 在 `vitest.config.ts` 里指向 `test/stubs/`。
