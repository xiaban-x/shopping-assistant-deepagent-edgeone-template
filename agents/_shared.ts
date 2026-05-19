/**
 * Shared utilities for milk-tea ordering agent endpoints.
 * - Model creation (ChatOpenAI via AI Gateway)
 * - SSE streaming helpers
 * - Order types
 * - Order persistence via context.store.langgraphStore
 */
import { ChatOpenAI } from "@langchain/openai";

// ─── Model ───

let cachedModel: ChatOpenAI | null = null;

export function createModel(): ChatOpenAI {
  if (cachedModel) return cachedModel;

  cachedModel = new ChatOpenAI({
    model: process.env.AI_MODEL || "@Pages/deepseek-v4-flash",
    apiKey: process.env.AI_GATEWAY_API_KEY!,
    configuration: {
      baseURL: process.env.AI_GATEWAY_BASE_URL!,
    },
    timeout: 300_000,
  });

  return cachedModel;
}

// ─── Logger ───

export function createLogger(name: string) {
  return {
    log(...args: unknown[]) {
      console.log(`[${name}][${new Date().toISOString()}]`, ...args);
    },
    error(...args: unknown[]) {
      console.error(`[${name}][${new Date().toISOString()}]`, ...args);
    },
  };
}

// ─── SSE Helpers ───

export function sseEvent(data: Record<string, unknown>): string {
  return `data: ${JSON.stringify(data)}\n\n`;
}

export function createSSEResponse(
  generator: AsyncGenerator<string>,
  signal?: AbortSignal
): Response {
  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(
            encoder.encode(sseEvent({ type: "ping", ts: Date.now() }))
          );
        } catch {}
      }, 5_000);
      try {
        for await (const chunk of generator) {
          if (signal?.aborted) break;
          controller.enqueue(encoder.encode(chunk));
        }
      } catch (e) {
        const error = e as Error;
        if (error.name !== "AbortError" && !signal?.aborted) {
          controller.enqueue(
            encoder.encode(
              sseEvent({ type: "error_message", content: error.message })
            )
          );
        }
      } finally {
        clearInterval(heartbeat);
        controller.close();
      }
    },
    cancel() {},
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
}

// ─── Order Types ───

export interface OrderItem {
  productId: string;
  productName: string;
  shopId: string;
  shopName: string;
  customization: {
    sweetness: string;
    ice: string;
    size: string;
    toppings: string[];
  };
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Order {
  orderId: string;
  items: OrderItem[];
  address: {
    id: string;
    label: string;
    address: string;
    phone: string;
  };
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  status:
    | "created"
    | "pending_payment"
    | "paid"
    | "preparing"
    | "delivering"
    | "completed";
  paymentMethod?: string;
  createdAt: string;
  updatedAt: string;
  estimatedDelivery?: string;
}

// ─── Order Persistence via langgraphStore ───
// context.store.langgraphStore 提供 namespace-based KV 存储

const ORDER_NAMESPACE = ["milktea", "orders"];

export async function saveOrder(context: any, order: Order): Promise<void> {
  try {
    await context.store.langgraphStore.put(ORDER_NAMESPACE, order.orderId, {
      ...order,
    });
  } catch (e) {
    createLogger("store").error("Failed to save order:", e);
  }
}

export async function getOrder(context: any, orderId: string): Promise<Order | null> {
  try {
    const item = await context.store.langgraphStore.get(ORDER_NAMESPACE, orderId);
    if (item) return item.value as Order;
  } catch {}
  return null;
}

export async function listOrders(context: any): Promise<Order[]> {
  try {
    const results = await context.store.langgraphStore.search(ORDER_NAMESPACE, {
      limit: 50,
    });
    return results
      .map((item: any) => item.value as Order)
      .sort(
        (a: Order, b: Order) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  } catch {}
  return [];
}
