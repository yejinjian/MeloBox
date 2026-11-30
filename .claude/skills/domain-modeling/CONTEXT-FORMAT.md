# CONTEXT.md 格式

## 结构

```md
# {上下文名称}

{一两句话：这个上下文是什么、为何存在。}

## Language

**Order**：
{一两句话定义该术语}
_Avoid_：Purchase, transaction

**Invoice**：
客户收货后发出的付款请求。
_Avoid_：Bill, payment request

**Customer**：
下单的个人或组织。
_Avoid_：Client, buyer, account
```

## 规则

- **有主见。** 同一概念有多个词时，选一个最好的，其余写在 `_Avoid_` 下。
- **定义要短。** 一两句封顶。定义它**是什么**，不是它做什么。
- **只收录本项目上下文特有的术语。** 通用编程概念（超时、错误类型、工具模式）即使项目里大量使用也不收录。加词前自问：这是本上下文的独特概念，还是通用编程概念？只有前者才收录。
- **自然聚类时用子标题分组。** 若所有词属于同一 cohesive 区域，平铺列表即可。

## 单上下文 vs 多上下文

**单上下文（大多数仓库）：** 根目录一个 `CONTEXT.md`。

**多上下文：** 根目录 `CONTEXT-MAP.md` 列出各上下文位置及关系：

```md
# Context Map

## Contexts

- [Ordering](./src/ordering/CONTEXT.md): receives and tracks customer orders
- [Billing](./src/billing/CONTEXT.md): generates invoices and processes payments
- [Fulfillment](./src/fulfillment/CONTEXT.md): manages warehouse picking and shipping

## Relationships

- **Ordering → Fulfillment**: Ordering emits `OrderPlaced` events; Fulfillment consumes them to start picking
- **Fulfillment → Billing**: Fulfillment emits `ShipmentDispatched` events; Billing consumes them to generate invoices
- **Ordering ↔ Billing**: Shared types for `CustomerId` and `Money`
```

推断规则：

- 存在 `CONTEXT-MAP.md` → 读地图找各上下文
- 仅有根 `CONTEXT.md` → 单上下文
- 都不存在 → 第一个术语定型时懒创建根 `CONTEXT.md`

多上下文时推断当前话题属于哪个上下文。不清楚就问。
