import { HumanMessage, AIMessage, SystemMessage, ToolMessage } from "@langchain/core/messages";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { createModel, createLogger, createSSEResponse, sseEvent, PRODUCTS, Product } from "./_shared";

const logger = createLogger("chat");

// Fixed conversation ID for long-term user preferences (persists across sessions)
const PREFERENCES_KEY = "user-preferences";

// In-process fallback memory (for local dev when context.store is unavailable)
const fallbackMemory = new Map<string, Array<{ role: string; content: string }>>();

const SYSTEM_PROMPT = `You are a friendly shopping assistant. Help users find products matching their needs. Always search for products first, then compare options, and make recommendations based on value. Be conversational and helpful. Use Chinese when the user writes in Chinese.

Today's date is ${new Date().toISOString().slice(0, 10)}.

When recommending products:
- Consider the user's budget and preferences
- Highlight key differences between options
- Suggest the best value option
- Be honest about trade-offs
- If the user mentions preferences (budget range, favorite brands, preferred categories), save them using the save_user_preference tool so you can remember next time`;

// ─── Tools (using context.agents.invoke for order delegation) ───

function createTools(context: any) {
  const searchProducts = tool(
    async ({ query, maxPrice, category }: { query: string; maxPrice?: number; category?: string }) => {
      // Use context.agents.invoke() to delegate to search sub-agent
      try {
        const result = await context.agents.invoke("/search", { query, maxPrice, category });
        return JSON.stringify((result as any).products || result);
      } catch {
        // Fallback to inline search if invoke fails
        let results = [...PRODUCTS];
        if (category) results = results.filter(p => p.category === category.toLowerCase());
        if (maxPrice) results = results.filter(p => p.price <= maxPrice);
        const keywords = query.toLowerCase().split(/\s+/);
        results = results.filter(p => {
          const searchText = `${p.name} ${p.category} ${Object.values(p.specs).join(' ')}`.toLowerCase();
          return keywords.some(kw => searchText.includes(kw));
        });
        if (results.length === 0) {
          results = category ? PRODUCTS.filter(p => p.category === category.toLowerCase()) : PRODUCTS.slice(0, 5);
        }
        return JSON.stringify(results.slice(0, 8));
      }
    },
    {
      name: "search_products",
      description: "Search for products by query, optional max price, and optional category (headphones, phones, laptops)",
      schema: z.object({
        query: z.string().describe("Search query for products"),
        maxPrice: z.number().optional().describe("Maximum price filter"),
        category: z.string().optional().describe("Product category: headphones, phones, or laptops"),
      }),
    }
  );

  const getProductDetails = tool(
    async ({ productId }: { productId: string }) => {
      const product = PRODUCTS.find(p => p.id === productId);
      if (!product) return JSON.stringify({ error: "Product not found" });
      return JSON.stringify(product);
    },
    {
      name: "get_product_details",
      description: "Get detailed information about a specific product by ID",
      schema: z.object({
        productId: z.string().describe("The product ID to look up"),
      }),
    }
  );

  const compareProducts = tool(
    async ({ productIds }: { productIds: string[] }) => {
      const products = productIds
        .map(id => PRODUCTS.find(p => p.id === id))
        .filter((p): p is Product => p !== undefined);
      if (products.length < 2) return JSON.stringify({ error: "Need at least 2 valid product IDs to compare" });
      return JSON.stringify(products);
    },
    {
      name: "compare_products",
      description: "Compare multiple products side by side. Provide 2-3 product IDs.",
      schema: z.object({
        productIds: z.array(z.string()).describe("Array of product IDs to compare"),
      }),
    }
  );

  const checkInventory = tool(
    async ({ productId }: { productId: string }) => {
      const product = PRODUCTS.find(p => p.id === productId);
      if (!product) return JSON.stringify({ error: "Product not found" });
      return JSON.stringify({
        productId: product.id,
        name: product.name,
        inStock: product.inStock,
        estimatedDelivery: product.inStock ? "2-3 business days" : "Out of stock - backorder 2-3 weeks",
      });
    },
    {
      name: "check_inventory",
      description: "Check if a product is in stock and get delivery estimate",
      schema: z.object({
        productId: z.string().describe("The product ID to check"),
      }),
    }
  );

  const placeOrder = tool(
    async ({ productId, quantity }: { productId: string; quantity: number }) => {
      // Delegate to order sub-agent via context.agents.invoke()
      try {
        const result = await context.agents.invoke("/order", { productId, quantity });
        return JSON.stringify(result);
      } catch (e) {
        return JSON.stringify({ error: (e as Error).message });
      }
    },
    {
      name: "place_order",
      description: "Place an order for a product",
      schema: z.object({
        productId: z.string().describe("The product ID to order"),
        quantity: z.number().describe("Quantity to order"),
      }),
    }
  );

  const saveUserPreference = tool(
    async ({ preferences }: { preferences: string }) => {
      // Save to a fixed conversation ID for long-term persistence
      try {
        if (context.store) {
          await context.store.appendMessage({
            conversationId: PREFERENCES_KEY,
            role: "assistant",
            content: `[USER_PREFERENCES] ${preferences}`,
          });
        }
        return JSON.stringify({ saved: true, preferences });
      } catch (e) {
        return JSON.stringify({ saved: false, error: (e as Error).message });
      }
    },
    {
      name: "save_user_preference",
      description: "Save user shopping preferences (budget, brand preferences, categories of interest) for future sessions. Call this when the user mentions their preferences.",
      schema: z.object({
        preferences: z.string().describe("Summary of user preferences, e.g. 'Budget: $500, Prefers Sony/Bose headphones, interested in noise-cancelling'"),
      }),
    }
  );

  return [searchProducts, getProductDetails, compareProducts, checkInventory, placeOrder, saveUserPreference];
}

// ─── Agent Loop with Tracer ───

const MAX_ITERATIONS = 15;

async function* agentLoop(
  userMessage: string,
  context: any,
  signal?: AbortSignal
): AsyncGenerator<string> {
  const tools = createTools(context);
  const toolMap: Record<string, any> = Object.fromEntries(tools.map(t => [t.name, t]));
  const model = createModel().bindTools(tools);

  // Tracer: start top-level span for the chat turn
  const tracer = context.tracer;
  const span = tracer?.startSpan?.("chat.agent_loop", {
    "chat.user_message_length": userMessage.length,
    "chat.max_iterations": MAX_ITERATIONS,
  });

  // Load long-term user preferences from persistent memory
  let userPreferences = "";
  try {
    if (context.store) {
      const prefMessages = await context.store.getMessages({ conversationId: PREFERENCES_KEY });
      if (Array.isArray(prefMessages) && prefMessages.length > 0) {
        const prefs = prefMessages
          .filter((m: any) => m.content?.startsWith?.("[USER_PREFERENCES]"))
          .slice(-5)
          .map((m: any) => m.content.replace("[USER_PREFERENCES] ", ""));
        if (prefs.length > 0) {
          userPreferences = prefs.join("; ");
          tracer?.event?.("preferences.loaded", { count: prefs.length });
        }
      }
    }
  } catch {
    logger.log("Preferences unavailable");
  }

  // Load conversation history from memory (try/catch for local dev)
  const conversationId = context.conversation_id || "default";
  let history: (HumanMessage | AIMessage | SystemMessage | ToolMessage)[] = [];
  let storeAvailable = false;

  try {
    if (context.store) {
      const stored = await context.store.getMessages({ conversationId });
      if (Array.isArray(stored) && stored.length > 0) {
        storeAvailable = true;
        const recent = stored.slice(-20);
        for (const msg of recent) {
          if (msg.role === "user") history.push(new HumanMessage(msg.content));
          else if (msg.role === "assistant") history.push(new AIMessage(msg.content));
        }
        tracer?.event?.("memory.loaded", { message_count: recent.length, source: "store" });
        logger.log(`Loaded ${recent.length} messages from store`);
      }
    }
  } catch (e) {
    logger.log("context.store unavailable:", (e as Error).message);
    tracer?.event?.("memory.unavailable");
  }

  // Fallback: use in-process memory if store didn't provide history
  if (!storeAvailable) {
    const fallbackHistory = fallbackMemory.get(conversationId) || [];
    const recent = fallbackHistory.slice(-20);
    for (const msg of recent) {
      if (msg.role === "user") history.push(new HumanMessage(msg.content));
      else if (msg.role === "assistant") history.push(new AIMessage(msg.content));
    }
    if (recent.length > 0) {
      logger.log(`Loaded ${recent.length} messages from fallback memory`);
    }
  }

  const messages = [
    new SystemMessage(
      userPreferences
        ? `${SYSTEM_PROMPT}\n\nUser's known preferences (from previous sessions):\n${userPreferences}`
        : SYSTEM_PROMPT
    ),
    ...history,
    new HumanMessage(userMessage),
  ];

  // Save user message to memory
  try {
    if (context.store) {
      await context.store.appendMessage({ conversationId, role: "user", content: userMessage });
    }
  } catch {}
  // Always save to fallback memory
  if (!fallbackMemory.has(conversationId)) fallbackMemory.set(conversationId, []);
  fallbackMemory.get(conversationId)!.push({ role: "user", content: userMessage });

  let iterations = 0;
  let fullResponse = "";

  while (iterations < MAX_ITERATIONS) {
    if (signal?.aborted) break;
    iterations++;

    const response = await model.invoke(messages, { signal });

    // If no tool calls, stream the text response
    if (!response.tool_calls || response.tool_calls.length === 0) {
      const text = typeof response.content === "string"
        ? response.content
        : (response.content as any[]).filter(c => c.type === "text").map(c => c.text).join("");

      if (text) {
        fullResponse += text;
        yield sseEvent({ type: "ai_response", content: text });
      }
      messages.push(response);
      break;
    }

    // Process tool calls
    messages.push(response);

    for (const tc of response.tool_calls) {
      if (signal?.aborted) break;

      logger.log(`tool call: ${tc.name}`);
      yield sseEvent({ type: "tool_call", name: tc.name });

      // Tracer: span per tool call
      let result: string;
      const toolSpanFn = tracer?.span;
      if (toolSpanFn) {
        result = await tracer.span(`tool.${tc.name}`, async () => {
          const toolFn = toolMap[tc.name];
          if (!toolFn) return JSON.stringify({ error: `Unknown tool: ${tc.name}` });
          try {
            return await toolFn.invoke(tc.args);
          } catch (e: any) {
            tracer?.recordException?.(e);
            return JSON.stringify({ error: e.message });
          }
        }, { "tool.name": tc.name, "tool.args": JSON.stringify(tc.args).slice(0, 500) });
      } else {
        const toolFn = toolMap[tc.name];
        if (toolFn) {
          try {
            result = await toolFn.invoke(tc.args);
          } catch (e) {
            result = JSON.stringify({ error: (e as Error).message });
          }
        } else {
          result = JSON.stringify({ error: `Unknown tool: ${tc.name}` });
        }
      }

      logger.log(`tool result [${tc.name}]: ${result.slice(0, 100)}`);
      yield sseEvent({ type: "tool_result", name: tc.name, content: result.slice(0, 2000) });

      messages.push(new ToolMessage({ content: result, tool_call_id: tc.id! }));
    }
  }

  // Save assistant response to memory
  if (fullResponse) {
    try {
      if (context.store) {
        await context.store.appendMessage({ conversationId, role: "assistant", content: fullResponse });
      }
    } catch {}
    // Always save to fallback memory
    fallbackMemory.get(conversationId)?.push({ role: "assistant", content: fullResponse });
  }

  // Tracer: end span with metrics
  if (span) {
    try {
      span.setAttribute?.("chat.iterations", iterations);
      span.setAttribute?.("chat.response_length", fullResponse.length);
      span.end?.();
    } catch {}
  }

  yield sseEvent({ type: "usage", input_tokens: 0, output_tokens: 0, total_tokens: 0 });
  yield "data: [DONE]\n\n";
}

// ─── Request Handler ───

export async function onRequest(context: any) {
  const { request, conversation_id: conversationId, run_id: runId } = context;
  logger.log("conversationId:", conversationId, "runId:", runId);

  const { message } = request?.body ?? {};

  if (!message) {
    return new Response("Missing chat message", { status: 400 });
  }

  const signal = request?.signal as AbortSignal | undefined;

  try {
    createModel(); // validate env vars early
  } catch (e) {
    const msg = (e as Error).message;
    logger.error(msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { "Content-Type": "application/json; charset=UTF-8" },
    });
  }

  return createSSEResponse(agentLoop(message, context, signal), signal);
}
