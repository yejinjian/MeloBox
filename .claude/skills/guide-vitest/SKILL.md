---
name: guide-vitest
description: 规范 Vitest 测试落点（src 镜像到 test/）、源码 alias 引用、以及改源码时同步测试并跑包内 test。用于写测试、迁测试、改 src 且该文件已有测试、或配置 vitest/tsconfig 的测试 include。
---

# Vitest 规范

改 `src`、写测试、迁测试、或改测试运行配置前读本 skill。需要写法样本时再读 `references/`，不要把本仓路径写进新测试的落点规则。

## 落点

```text
{package}/src/{path}.ts   →  {package}/test/{path}.test.ts
{package}/src/{path}.vue  →  {package}/test/{path}.test.ts
```

- 测试不放在 `src/`。
- `test/` 下不再套一层 `src/`。
- 默认与源文件一对一镜像。跨模块场景可以额外写 `{package}/test/{scenario}.test.ts`，不必对应单个源文件。
- 不是每个源文件都必须有孪生测试（入口、页面、类型声明通常不必）。本 skill **不**规定哪些目录必须新建测试；那是工程自己的加严。

## 引用被测模块

测试通过**该包已有的** `src` alias 引用源码（alias 字符串以该包 `tsconfig` / 测试运行器配置为准）。没有 alias 时，用指向该包 `src/` 的相对路径。不要另起一套 import 风格。

## Agent 纪律

1. 改已有被测源码 → 必须改对应测试。
2. 跑该包 `package.json` 里已有的 `test`（脚本名以文件为准）。
3. 不要把测试 watch 绑进开发服务器，除非工程已经这样做。

## 配置

测试运行器的 `include` 指向 `test/**/*.test.ts`（或该工程等价 glob）。若工程有 typecheck，测试应与 `src` 同一套路径映射，并被同一份（或专门的）tsconfig include。

## 样本

- HTTP client / mock `fetch`：[references/http.test.ts](references/http.test.ts)
- mock 下一层、测编排与映射：[references/service.test.ts](references/service.test.ts)
