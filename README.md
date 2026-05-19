# 奶茶点单助手 - EdgeOne Pages AI Agent Template

基于 [LangGraph](https://docs.langchain.com/oss/javascript/langgraph/overview) StateGraph 工作流引擎构建的对话式奶茶点单助手，部署在 [EdgeOne Pages](https://edgeone.ai) Agent 平台。

## 特性

- **LangGraph StateGraph 工作流** — 多步骤订单流程通过有向图控制，条件路由实现灵活跳转
- **Human-in-the-Loop** — 关键节点等待用户输入（商品选择、规格、地址、支付确认），卡片式 UI 交互
- **跨请求状态持久化** — 通过 `context.store.langgraphStore` KV 存储工作流状态，支持断点续接
- **富交互卡片** — 商品轮播、规格选择器、地址选择、订单确认、支付模拟、订单状态
- **SSE 流式响应** — 实时推送工作流步骤和卡片事件
- **浮窗对话** — 着陆页 + 右下角可拖动/可调整大小的对话浮窗
- **订单状态机** — created → pending_payment → paid → preparing → delivering → completed
- **双语支持** — 中文/英文切换

## 工作流架构

```
START → intent_recognition → [routeByIntent]
  ├── recommend_products → show_specs → select_address → confirm_order → process_payment → complete_order → END
  ├── lookup_order → END
  └── general_chat → END
```

每个 `→` 之间的条件边检查：用户是否已提供所需数据？
- 已提供 → pass through（不暂停）
- 未提供 → 发送卡片事件，graph 到 END，等待下次用户输入

## 技术栈

| 层 | 技术 |
|---|------|
| 前端 | Next.js 16, React 19, Tailwind CSS |
| AI 编排 | @langchain/langgraph (StateGraph) |
| LLM | ChatOpenAI (via AI Gateway) |
| 平台 | EdgeOne Pages Agent Runtime |
| 状态持久化 | context.store.langgraphStore (BaseStore KV) |
| 消息历史 | context.store.appendMessage / getMessages |
| 流式传输 | Server-Sent Events (SSE) |

## 快速开始

```bash
# 安装依赖
npm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 填入 AI_GATEWAY_API_KEY 和 AI_GATEWAY_BASE_URL

# 启动开发服务器
npx edgeone dev
```

访问 `http://localhost:8088` 查看着陆页，点击右下角浮窗开始点单。

## 环境变量

| 变量 | 必填 | 说明 |
|------|------|------|
| `AI_GATEWAY_API_KEY` | 是 | AI Gateway API Key |
| `AI_GATEWAY_BASE_URL` | 是 | AI Gateway 地址 |
| `AI_MODEL` | 否 | 模型名称（默认 `@Pages/deepseek-v4-flash`） |

## 项目结构

```
agents/
  _shared.ts             — Model 创建、SSE 工具、Order 类型、langgraphStore 存取
  _data/products.ts      — 奶茶商品目录（5 店铺、17 饮品、规格选项、地址）
  _graph/
    state.ts             — OrderGraphState Annotation 定义
    nodes.ts             — 9 个图节点实现（意图识别、推荐、规格、地址、确认、支付、完成...）
    edges.ts             — 5 个条件路由函数
    builder.ts           — StateGraph 编译
  chat.ts                — 主入口：加载状态 → 运行图 → 流式 SSE → 保存状态
  order.ts               — 订单 CRUD（create/query/pay/update_status/list）
  stop.ts                — 中断活跃运行
  health.ts              — 健康检查
  test.ts                — 模型连通性测试

app/
  page.tsx               — 着陆页（介绍 + CTA）
  components/
    chat-widget.tsx      — 浮窗容器（可拖动/可调整大小）
    chat-panel.tsx       — 对话面板（SSE 事件解析 + 卡片渲染）
    chat-input.tsx       — 输入框 + 建议按钮
    message-bubble.tsx   — 消息气泡（Markdown 渲染）
    workflow-progress.tsx — 步骤进度条
    cards/
      product-card.tsx        — 饮品卡片
      product-carousel.tsx    — 商品轮播
      spec-selector.tsx       — 规格选择（糖度/冰量/杯型/加料）
      address-selector.tsx    — 地址选择
      order-confirm.tsx       — 订单确认卡片
      payment-card.tsx        — 支付卡片
      order-status.tsx        — 订单状态卡片
```

## EdgeOne Pages 平台能力

| 能力 | API | 用途 |
|------|-----|------|
| 消息存储 | `context.store.appendMessage/getMessages` | 对话历史 |
| KV 存储 | `context.store.langgraphStore.put/get` | 工作流状态 + 订单数据 |
| 运行取消 | `context.utils.abortActiveRun()` | /stop 端点 |
| 会话隔离 | `context.conversation_id` | 多用户并发 |
| 中断信号 | `context.request.signal` | 优雅取消 |

## SSE 事件协议

```typescript
// 卡片事件 → 前端渲染交互组件
{ type: "card", cardType: "product_list" | "spec_selector" | "address_selector" | "order_confirm" | "payment" | "order_status", data: {...} }

// AI 文本
{ type: "ai_response", content: "..." }

// 工作流步骤（前端显示加载状态）
{ type: "workflow_step", step: "...", label: "..." }

// 心跳 + 结束
{ type: "ping", ts: number }
data: [DONE]
```

## 部署

```bash
npx edgeone deploy
```

## License

MIT
