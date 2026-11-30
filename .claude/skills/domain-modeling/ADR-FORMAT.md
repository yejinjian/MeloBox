# ADR 格式与操作

ADR 存放在 `docs/adr/`（或各限界上下文旁的 `docs/adr/`）。文件名：`NNNN-slug.md`，四位全局唯一序号。

懒创建：第一篇 ADR 需要时再建 `docs/adr/`。

## 何时写

三条件**全部**满足时提议，**用户确认后**落盘（见 SKILL.md）。一条 ADR 只记**一个**决定；出现「而且还要」就拆分。

## 模板

```markdown
---
status: accepted
date: YYYY-MM-DD
---

# {简短标题}

## Decision

**{一两句清晰陈述已采纳的决定，加粗。}**

## Context

{为何是此刻要做这个决定；约束与背景。不是百科全书。}

## Options considered

- **选项 A**（采纳）：简述 — 利弊
- **选项 B**：简述 — 利弊
- **选项 C**：简述 — 利弊

## Consequences

{带来什么便利或负担？至少一条负面或重评触发条件。}

## Advice

{可选。决策前收到的外部意见——咨询了谁、说了什么。无外部输入则整节省略，不要留空标题。}
```

章节名与 YAML key 保持英文；正文用中文。

## 元数据

最小 YAML：

```yaml
---
status: accepted
date: YYYY-MM-DD
superseded_by: "NNNN"   # 仅 status 为 superseded 时出现
---
```

- `status`：`accepted` | `superseded`
- `date`：决定日期，`YYYY-MM-DD`
- 标题只在 H1；编号只在文件名

## 存放位置

- 无 `CONTEXT-MAP.md`：全部写入根 `docs/adr/`
- 有 `CONTEXT-MAP.md`：系统级决策仍在根 `docs/adr/`；仅作用于某上下文的决策写入该上下文旁的 `docs/adr/`

## 编号

扫描仓库内全部 `**/docs/adr/*.md`，取最大四位序号 +1。全局唯一（跨目录不重复）。`superseded_by` 只存四位数字。

## 索引

只维护根目录 `docs/adr/README.md` 一张总表，收录**全部** ADR（含各上下文目录中的），新建或 supersede 时同步更新：

```markdown
| [0001](0001-slug.md) | 标题 | accepted |
| [0002](../src/ordering/docs/adr/0002-slug.md) | 标题 | accepted |
```

上下文目录内不再各维护一份索引。

## 生命周期

- **未 push**：可改正文
- **已 push**：正文只读；仅可改 YAML 元数据（主要是 `status`、`superseded_by`）
- 新 ADR 默认 `status: accepted`（已过三条件且用户确认，不走 `proposed` 评审流）

## Supersede（推翻旧决定）

等价于 adr-tools 的 `adr new -s <N>`，两步：

### 1. 标记旧 ADR

只改 YAML，**不改正文章节**：

```yaml
status: superseded
superseded_by: "NNNN"
```

### 2. 创建新 ADR

在 **Context** 中引用被推翻的 ADR：

```markdown
## Context

Supersedes [ADR-000N](000N-old-title.md).

{解释旧决定为何不再成立}
```

新 ADR 的 Context 里写反向链接；旧 ADR 的 YAML 里写 `superseded_by`。

### 3. 更新 README 索引

旧行改 `superseded`，新增一行。

## 写作纪律

- **先写 Decision** — 一两句写不出来说明决定还糊
- **Context 是「为何是现在」** — 什么迫使今天必须定
- **Consequences 要有负面** — 一边倒的 ADR 是红旗
- **一条一个决定** — 「而且还要」就拆

## 提交

不要单独为 ADR 创建 commit。用户要求提交功能时，将 ADR 文件与 `docs/adr/README.md` 一并纳入同一提交。
