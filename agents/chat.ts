/**
 * Main Chat Agent — LangGraph Ordering Workflow
 *
 * Uses langgraphStore for workflow state persistence between requests.
 * Each request: load state → run graph → save state.
 */
import {
  createLogger,
  createSSEResponse,
  sseEvent,
  saveOrder,
} from "./_shared";
import { buildOrderGraph } from "./_graph/builder";
import { CUSTOMIZATION_OPTIONS, DEFAULT_ADDRESSES } from "./_data/products";
import type { OrderState } from "./_graph/state";

const logger = createLogger("chat");

const STEP_LABELS: Record<string, string> = {
  intent_recognition: "理解意图...",
  recommend_products: "搜索推荐...",
  show_specs: "选择规格",
  select_address: "选择地址",
  confirm_order: "确认订单",
  process_payment: "处理支付...",
  complete_order: "完成订单",
  lookup_order: "查询订单...",
  general_chat: "思考中...",
};

const STATE_NAMESPACE = ["milktea", "workflow"];

// ─── State Persistence via langgraphStore ───

async function loadState(context: any, threadId: string): Promise<Partial<OrderState> | null> {
  try {
    const item = await context.store.langgraphStore.get(STATE_NAMESPACE, threadId);
    if (item?.value) return item.value as Partial<OrderState>;
  } catch {}
  return null;
}

async function saveState(context: any, threadId: string, state: Partial<OrderState>): Promise<void> {
  try {
    await context.store.langgraphStore.put(STATE_NAMESPACE, threadId, { ...state });
  } catch (e) {
    logger.error("Failed to save state:", e);
  }
}

async function clearState(context: any, threadId: string): Promise<void> {
  try {
    await context.store.langgraphStore.put(STATE_NAMESPACE, threadId, null);
  } catch {}
}

// ─── SSE Stream Generator ───

async function* streamOrderFlow(
  userMessage: string,
  context: any,
  signal?: AbortSignal
): AsyncGenerator<string> {
  const conversationId = context.conversation_id || "default";
  const graph = buildOrderGraph();

  // Load prior state from langgraphStore
  let priorState = await loadState(context, conversationId);

  // If last order completed, start fresh
  if (priorState?.paymentStatus === "completed") {
    await clearState(context, conversationId);
    priorState = null;
  }

  // Build initial state
  const input: Partial<OrderState> = {
    ...(priorState || {}),
    userInput: userMessage,
    aiResponse: "",
    waitingForUser: false,
  };

  // Stream graph execution
  const stream = await graph.stream(input, { signal });

  let lastState: Partial<OrderState> = { ...input };

  for await (const event of stream) {
    if (signal?.aborted) break;

    for (const [nodeName, output] of Object.entries(event)) {
      const nodeOutput = output as Partial<OrderState>;
      lastState = { ...lastState, ...nodeOutput };

      // Emit workflow step
      const label = STEP_LABELS[nodeName] || nodeName;
      yield sseEvent({ type: "workflow_step", step: nodeName, label });

      // Emit card events only when waiting for user
      if (nodeName === "recommend_products" && nodeOutput.recommendedProducts?.length && nodeOutput.waitingForUser) {
        yield sseEvent({
          type: "card",
          cardType: "product_list",
          data: { products: nodeOutput.recommendedProducts },
        });
      }

      if (nodeName === "show_specs" && nodeOutput.waitingForUser) {
        const product = lastState.selectedProduct;
        if (product) {
          yield sseEvent({
            type: "card",
            cardType: "spec_selector",
            data: { product, options: CUSTOMIZATION_OPTIONS },
          });
        }
      }

      if (nodeName === "select_address" && nodeOutput.waitingForUser) {
        yield sseEvent({
          type: "card",
          cardType: "address_selector",
          data: { addresses: DEFAULT_ADDRESSES },
        });
      }

      if (nodeName === "confirm_order" && nodeOutput.order && nodeOutput.waitingForUser) {
        yield sseEvent({
          type: "card",
          cardType: "order_confirm",
          data: { order: nodeOutput.order },
        });
      }

      if (nodeName === "process_payment" && nodeOutput.order && nodeOutput.waitingForUser) {
        yield sseEvent({
          type: "card",
          cardType: "payment",
          data: {
            orderId: nodeOutput.order.orderId,
            amount: nodeOutput.order.totalAmount,
            methods: ["wechat_pay", "alipay"],
          },
        });
      }

      if (nodeName === "complete_order" && nodeOutput.order) {
        yield sseEvent({
          type: "card",
          cardType: "order_status",
          data: { order: nodeOutput.order },
        });
        await saveOrder(context, nodeOutput.order as any);
      }

      // Emit AI text
      if (nodeOutput.aiResponse && nodeOutput.aiResponse.trim()) {
        yield sseEvent({ type: "ai_response", content: nodeOutput.aiResponse });
      }
    }
  }

  // Persist state for next request
  await saveState(context, conversationId, lastState);

  // Save conversation messages
  try {
    await context.store.appendMessage({
      conversationId,
      role: "user",
      content: userMessage,
    });
    if (lastState.aiResponse) {
      await context.store.appendMessage({
        conversationId,
        role: "assistant",
        content: lastState.aiResponse,
      });
    }
  } catch {}

  yield sseEvent({ type: "usage", input_tokens: 0, output_tokens: 0, total_tokens: 0 });
  yield "data: [DONE]\n\n";
}

// ─── HTTP Handler ───

export async function onRequest(context: any) {
  const { request } = context;
  const body = request?.body ?? {};
  const { message } = body;

  if (!message) {
    return new Response(JSON.stringify({ error: "Missing message" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  logger.log(`Chat request: "${(message as string).slice(0, 60)}..."`);

  const signal = request?.signal as AbortSignal | undefined;
  const generator = streamOrderFlow(message, context, signal);
  return createSSEResponse(generator, signal);
}
