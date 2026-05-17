# Shopping Assistant - EdgeOne Pages AI Agent Template

An AI-powered shopping assistant built on [EdgeOne Pages](https://edgeone.ai) Agent platform, demonstrating multi-agent orchestration, persistent memory, streaming responses, and tool-calling capabilities.

## Features

- **Multi-Agent Orchestration** — Main chat agent delegates to specialized sub-agents (`/search`, `/order`) via `context.agents.invoke()`
- **Persistent Conversation Memory** — Uses `context.store` (Memory API) for cross-request chat history with automatic conversation isolation
- **Long-term User Preferences** — Remembers user preferences (budget, brand, category) across sessions using dedicated memory storage
- **Streaming SSE Responses** — Real-time token-by-token output with 5s heartbeat keep-alive
- **Tool Calling** — Search products, compare specs, check inventory, place orders via structured tool calls
- **deepagents Integration** — Independent `/recommend` endpoint showcasing `createDeepAgent` + middleware (retry, rate limit)
- **Observability** — `context.tracer` spans for every tool call and agent loop iteration
- **Graceful Cancellation** — `context.utils.abortActiveRun()` for proper run termination
- **Bilingual UI** — Chinese/English toggle with full i18n support
- **Markdown Rendering** — Rich AI responses with tables, formatting via react-markdown + remark-gfm

## Architecture

```
Frontend (Next.js)
  └─ POST /chat (SSE stream)
       ├─ context.store.getMessages()     ← Load conversation history
       ├─ context.store (preferences)     ← Load user preferences
       ├─ model.bindTools() + while loop  ← Manual agent loop (~12-15k tokens)
       │    ├─ search_products → context.agents.invoke("/search")
       │    ├─ place_order → context.agents.invoke("/order")
       │    ├─ compare_products (inline)
       │    ├─ check_inventory (inline)
       │    └─ save_user_preference → persistent memory
       ├─ context.tracer.span()           ← Observability
       └─ context.store.appendMessage()   ← Save to memory

Independent endpoints:
  POST /recommend  → createDeepAgent + middleware (deepagents showcase)
  POST /search     → Product search sub-agent
  POST /order      → Order processing sub-agent
  POST /stop       → context.utils.abortActiveRun()
  GET  /health     → Health check
  POST /test       → Model connectivity test
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, React 19, Tailwind CSS |
| AI Framework | LangChain (manual agent loop) + deepagents (recommend endpoint) |
| Platform | EdgeOne Pages Agent Runtime |
| Streaming | Server-Sent Events (SSE) |
| Model | `@Pages/deepseek-v4-flash` (configurable via `AI_MODEL` env) |

## Quick Start

```bash
# Install dependencies
npm install

# Set environment variables
export AI_GATEWAY_API_KEY="your-api-key"
export AI_GATEWAY_BASE_URL="your-gateway-url"

# Run development server
npx edgeone dev
```

Visit `http://localhost:3000` to start chatting.

## EdgeOne Platform Features Used

| Feature | API | Usage |
|---------|-----|-------|
| Conversation Memory | `context.store.getMessages/appendMessage` | Chat history + user preferences |
| Agent Invocation | `context.agents.invoke()` | Orchestrate search/order sub-agents |
| Observability | `context.tracer.startSpan/span/event` | Trace agent loops and tool calls |
| Run Cancellation | `context.utils.abortActiveRun()` | Stop endpoint |
| Conversation ID | `context.conversation_id` | Session isolation |
| Abort Signal | `context.request.signal` | Graceful request cancellation |

## Project Structure

```
agents/
  _shared.ts       — Model init (ChatOpenAI), logger, SSE helpers, product data
  chat.ts          — Main chat agent with tool calling + memory
  recommend.ts     — deepagents-powered recommendation endpoint
  search.ts        — Product search sub-agent
  order.ts         — Order processing sub-agent
  stop.ts          — Run cancellation endpoint
  health.ts        — Health check
  test.ts          — Model connectivity test

app/
  page.tsx         — Main layout (chat + product grid)
  components/      — Chat panel, product cards, compare table
  globals.css      — Tailwind + custom scrollbar

lib/
  i18n.tsx         — Bilingual translations (zh/en)
  utils.ts         — Tailwind merge utility
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `AI_GATEWAY_API_KEY` | Yes | API key for the AI gateway |
| `AI_GATEWAY_BASE_URL` | Yes | Base URL of the AI gateway |
| `AI_MODEL` | No | Model name (default: `@Pages/deepseek-v4-flash`) |

## Deployment

```bash
npx edgeone deploy
```

The template is ready for one-click deployment on EdgeOne Pages.

## License

MIT
