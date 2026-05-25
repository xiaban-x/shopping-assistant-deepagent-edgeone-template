# Shopping Assistant - EdgeOne Pages AI Agent Template

Conversational milk tea ordering assistant built with [LangGraph](https://docs.langchain.com/oss/javascript/langgraph/overview) StateGraph workflow engine, deployed on [EdgeOne Pages](https://edgeone.ai) Agent platform.

## Features

- **LangGraph StateGraph Workflow** — Multi-step ordering flow controlled by directed graph with conditional routing
- **Human-in-the-Loop** — Key nodes wait for user input (product selection, specs, address, payment confirmation) via interactive cards
- **Cross-Request State Persistence** — Workflow state stored via `context.store.langgraphStore` KV, supports session resume
- **Rich Interactive Cards** — Product carousel, spec selector, address picker, order confirmation, payment simulation, order status
- **SSE Streaming** — Real-time workflow step and card event push
- **Chat Widget** — Landing page + draggable/resizable floating chat window
- **Order State Machine** — created → pending_payment → paid → preparing → delivering → completed
- **Bilingual Support** — Chinese / English toggle

## Workflow Architecture

```
START → intent_recognition → [routeByIntent]
  ├── recommend_products → show_specs → select_address → confirm_order → process_payment → complete_order → END
  ├── lookup_order → END
  └── general_chat → END
```

Each conditional edge checks: has user provided required data?
- Provided → pass through (no pause)
- Not provided → emit card event, graph ends, wait for next user input

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, React 19, Tailwind CSS |
| AI Orchestration | @langchain/langgraph (StateGraph) |
| LLM | ChatOpenAI (via AI Gateway) |
| Platform | EdgeOne Pages Agent Runtime |
| State Persistence | context.store.langgraphStore (BaseStore KV) |
| Message History | context.store.appendMessage / getMessages |
| Streaming | Server-Sent Events (SSE) |

## Quick Start

```bash
# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with AI_GATEWAY_API_KEY and AI_GATEWAY_BASE_URL

# Start development server
edgeone pages dev
```

Visit `http://localhost:8088` — landing page with floating chat widget in bottom-right corner.

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `AI_GATEWAY_API_KEY` | Yes | AI Gateway API Key |
| `AI_GATEWAY_BASE_URL` | Yes | AI Gateway Base URL |
| `AI_MODEL` | No | Model name (default: `@Pages/deepseek-v4-flash`) |

## Project Structure

```
agents/
  _shared.ts             — Model creation, SSE helpers, Order types, langgraphStore access
  _data/products.ts      — Milk tea catalog (5 shops, 17 drinks, spec options, addresses)
  _graph/
    state.ts             — OrderGraphState Annotation definition
    nodes.ts             — 9 graph nodes (intent, recommend, specs, address, confirm, payment, complete...)
    edges.ts             — 5 conditional routing functions
    builder.ts           — StateGraph compilation
  chat.ts                — Main entry: load state → run graph → stream SSE → save state
  order.ts               — Order CRUD (create/query/pay/update_status/list)
  stop.ts                — Abort active run
  health.ts              — Health check
  test.ts                — Model connectivity test

app/
  page.tsx               — Landing page (intro + CTA)
  components/
    chat-widget.tsx      — Floating chat container (draggable/resizable)
    chat-panel.tsx       — Chat panel (SSE event parsing + card rendering)
    chat-input.tsx       — Input box + suggestion buttons
    message-bubble.tsx   — Message bubble (Markdown rendering)
    workflow-progress.tsx — Step progress bar
    cards/
      product-card.tsx        — Drink card
      product-carousel.tsx    — Product carousel
      spec-selector.tsx       — Spec selection (sweetness/ice/size/toppings)
      address-selector.tsx    — Address picker
      order-confirm.tsx       — Order confirmation card
      payment-card.tsx        — Payment card
      order-status.tsx        — Order status card
```

## EdgeOne Pages Platform Features

| Feature | API | Usage |
|---------|-----|-------|
| Message Storage | `context.store.appendMessage/getMessages` | Conversation history |
| KV Storage | `context.store.langgraphStore.put/get` | Workflow state + order data |
| Run Cancellation | `context.utils.abortActiveRun()` | /stop endpoint |
| Session Isolation | `context.conversation_id` | Multi-user concurrency |
| Abort Signal | `context.request.signal` | Graceful cancellation |

## SSE Event Protocol

```typescript
// Card events → frontend renders interactive components
{ type: "card", cardType: "product_list" | "spec_selector" | "address_selector" | "order_confirm" | "payment" | "order_status", data: {...} }

// AI text
{ type: "ai_response", content: "..." }

// Workflow steps (frontend shows loading state)
{ type: "workflow_step", step: "...", label: "..." }

// Heartbeat + end
{ type: "ping", ts: number }
data: [DONE]
```

## Deployment

```bash
edgeone pages deploy
```

## License

MIT
