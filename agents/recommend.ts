/**
 * /recommend — Independent deepagents-powered endpoint.
 * Showcases createDeepAgent + middleware for autonomous product recommendations.
 * Per DEVELOPMENT_GUIDE: deepagents works best as standalone endpoints, not inside agents.invoke().
 */
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { createDeepAgent } from "deepagents";
import { modelRetryMiddleware, modelCallLimitMiddleware, toolRetryMiddleware, toolCallLimitMiddleware } from "langchain";
import { createModel, createLogger, PRODUCTS } from "./_shared";

const logger = createLogger("recommend");

type Agent = ReturnType<typeof createDeepAgent>;
let agent: Agent | null = null;

// ─── Recommendation Tools ───

const searchByBudget = tool(
  async ({ budget, category }: { budget: number; category?: string }) => {
    let results = PRODUCTS.filter(p => p.price <= budget && p.inStock);
    if (category) results = results.filter(p => p.category === category.toLowerCase());
    results.sort((a, b) => b.rating - a.rating);
    return JSON.stringify(results.slice(0, 5));
  },
  {
    name: "search_by_budget",
    description: "Find top-rated in-stock products within a budget, optionally filtered by category",
    schema: z.object({
      budget: z.number().describe("Maximum budget in USD"),
      category: z.string().optional().describe("Product category: headphones, phones, or laptops"),
    }),
  }
);

const getTopRated = tool(
  async ({ category, limit }: { category: string; limit?: number }) => {
    const results = PRODUCTS
      .filter(p => p.category === category.toLowerCase() && p.inStock)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, limit || 3);
    return JSON.stringify(results);
  },
  {
    name: "get_top_rated",
    description: "Get top-rated products in a category",
    schema: z.object({
      category: z.string().describe("Product category: headphones, phones, or laptops"),
      limit: z.number().optional().describe("Max number of results (default 3)"),
    }),
  }
);

const getBestValue = tool(
  async ({ category }: { category: string }) => {
    const results = PRODUCTS
      .filter(p => p.category === category.toLowerCase() && p.inStock)
      .sort((a, b) => (b.rating / b.price) - (a.rating / a.price))
      .slice(0, 3);
    return JSON.stringify(results.map(p => ({
      ...p,
      valueScore: (p.rating / p.price * 100).toFixed(2),
    })));
  },
  {
    name: "get_best_value",
    description: "Get best value-for-money products (highest rating/price ratio) in a category",
    schema: z.object({
      category: z.string().describe("Product category: headphones, phones, or laptops"),
    }),
  }
);

// ─── Agent Setup ───

function getAgent(): Agent {
  if (!agent) {
    const model = createModel();
    agent = createDeepAgent({
      model,
      systemPrompt: `You are a product recommendation expert. Given a user's needs, use the available tools to find the best products and provide a clear, concise recommendation with reasoning. Compare options and explain trade-offs. Use Chinese when the user writes in Chinese.

Today: ${new Date().toISOString().slice(0, 10)}`,
      tools: [searchByBudget, getTopRated, getBestValue],
      middleware: [
        modelRetryMiddleware({ maxRetries: 3 }),
        modelCallLimitMiddleware({ runLimit: 10 }),
        toolRetryMiddleware({ maxRetries: 2, tools: ["search_by_budget", "get_top_rated", "get_best_value"] }),
        toolCallLimitMiddleware({ toolName: "search_by_budget", runLimit: 5 }),
      ],
    });
  }
  return agent;
}

// ─── Request Handler (SSE streaming via deepagents) ───

export async function onRequest(context: any) {
  const { request } = context;
  const { message } = request?.body ?? {};

  if (!message) {
    return new Response(JSON.stringify({ error: "Missing message" }), {
      status: 400,
      headers: { "Content-Type": "application/json; charset=UTF-8" },
    });
  }

  logger.log("Recommendation request:", message.slice(0, 100));

  try {
    const agentInstance = getAgent();
    const stream = await agentInstance.stream(
      { messages: [{ role: "user", content: message }] },
      { streamMode: "messages", signal: request?.signal }
    );

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        const heartbeat = setInterval(() => {
          try {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "ping", ts: Date.now() })}\n\n`));
          } catch {}
        }, 5_000);

        try {
          for await (const chunk of stream) {
            if (request?.signal?.aborted) break;
            const [msg] = chunk as any[];

            // Extract text content from AI messages
            if (msg?.constructor?.name === "AIMessageChunk" && msg.content) {
              const text = typeof msg.content === "string"
                ? msg.content
                : (msg.content as any[]).filter((c: any) => c.type === "text").map((c: any) => c.text).join("");
              if (text && !msg.tool_call_chunks?.length) {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "ai_response", content: text })}\n\n`));
              }
            }

            // Tool calls
            if (msg?.constructor?.name === "AIMessageChunk" && msg.tool_call_chunks?.length) {
              for (const tc of msg.tool_call_chunks) {
                if (tc.name) {
                  controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "tool_call", name: tc.name })}\n\n`));
                }
              }
            }

            // Tool results
            if (msg?.constructor?.name === "ToolMessage") {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "tool_result", name: msg.name, content: msg.content?.toString().slice(0, 2000) })}\n\n`));
            }
          }
        } catch (e) {
          const error = e as Error;
          if (error.name !== "AbortError" && !request?.signal?.aborted) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "error_message", content: error.message })}\n\n`));
          }
        } finally {
          clearInterval(heartbeat);
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        }
      },
      cancel() {
        logger.log("Client disconnected from /recommend");
      },
    });

    return new Response(readable, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (e) {
    logger.error("Error:", (e as Error).message);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { "Content-Type": "application/json; charset=UTF-8" },
    });
  }
}
