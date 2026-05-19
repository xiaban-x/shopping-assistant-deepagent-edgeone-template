/**
 * Order Management Agent
 *
 * Handles order CRUD via context.store KV.
 * State machine: created → pending_payment → paid → preparing → delivering → completed
 */
import {
  createLogger,
  saveOrder,
  getOrder,
  listOrders,
  type Order,
} from "./_shared";

const logger = createLogger("order");

export async function onRequest(context: any) {
  const { request } = context;
  const body = request?.body ?? {};
  const { action, ...payload } = body;

  switch (action) {
    case "create":
      return handleCreateOrder(context, payload);
    case "query":
      return handleQueryOrder(context, payload);
    case "pay":
      return handlePayment(context, payload);
    case "update_status":
      return handleStatusUpdate(context, payload);
    case "list":
      return handleListOrders(context);
    default:
      return jsonResponse(400, {
        error: "Unknown action. Use: create, query, pay, update_status, list",
      });
  }
}

async function handleCreateOrder(context: any, payload: any) {
  const { order } = payload;
  if (!order || !order.orderId) {
    return jsonResponse(400, { error: "Missing order data" });
  }

  await saveOrder(context, order);
  logger.log(`Order created: ${order.orderId}`);
  return jsonResponse(200, { success: true, orderId: order.orderId });
}

async function handleQueryOrder(context: any, payload: any) {
  const { orderId } = payload;
  if (!orderId) {
    return jsonResponse(400, { error: "Missing orderId" });
  }

  const order = await getOrder(context, orderId);
  if (order) {
    return jsonResponse(200, { order });
  }
  return jsonResponse(404, { error: "Order not found" });
}

async function handlePayment(context: any, payload: any) {
  const { orderId, paymentMethod = "wechat_pay" } = payload;
  if (!orderId) {
    return jsonResponse(400, { error: "Missing orderId" });
  }

  const order = await getOrder(context, orderId);
  if (!order) {
    return jsonResponse(404, { error: "Order not found" });
  }

  if (order.status !== "pending_payment" && order.status !== "created") {
    return jsonResponse(400, {
      error: `Cannot pay order in status: ${order.status}`,
    });
  }

  // Simulate payment processing
  const updatedOrder: Order = {
    ...order,
    status: "paid",
    paymentMethod,
    updatedAt: new Date().toISOString(),
  };

  await saveOrder(context, updatedOrder);
  logger.log(`Order paid: ${orderId} via ${paymentMethod}`);

  // Simulate status progression (preparing → delivering → completed)
  simulateDelivery(context, orderId);

  return jsonResponse(200, { success: true, order: updatedOrder });
}

async function handleStatusUpdate(context: any, payload: any) {
  const { orderId, status } = payload;
  if (!orderId || !status) {
    return jsonResponse(400, { error: "Missing orderId or status" });
  }

  const validStatuses: Order["status"][] = [
    "created", "pending_payment", "paid", "preparing", "delivering", "completed",
  ];
  if (!validStatuses.includes(status)) {
    return jsonResponse(400, { error: `Invalid status: ${status}` });
  }

  const order = await getOrder(context, orderId);
  if (!order) {
    return jsonResponse(404, { error: "Order not found" });
  }

  const updatedOrder: Order = {
    ...order,
    status,
    updatedAt: new Date().toISOString(),
  };
  await saveOrder(context, updatedOrder);
  return jsonResponse(200, { success: true, order: updatedOrder });
}

async function handleListOrders(context: any) {
  const orders = await listOrders(context);
  return jsonResponse(200, { orders });
}

/** Simulate delivery status progression after payment */
function simulateDelivery(context: any, orderId: string) {
  // preparing after 3s
  setTimeout(async () => {
    try {
      const order = await getOrder(context, orderId);
      if (order && order.status === "paid") {
        await saveOrder(context, {
          ...order,
          status: "preparing",
          updatedAt: new Date().toISOString(),
        });
      }
    } catch {}
  }, 3000);

  // delivering after 8s
  setTimeout(async () => {
    try {
      const order = await getOrder(context, orderId);
      if (order && order.status === "preparing") {
        await saveOrder(context, {
          ...order,
          status: "delivering",
          updatedAt: new Date().toISOString(),
        });
      }
    } catch {}
  }, 8000);

  // completed after 15s
  setTimeout(async () => {
    try {
      const order = await getOrder(context, orderId);
      if (order && order.status === "delivering") {
        await saveOrder(context, {
          ...order,
          status: "completed",
          updatedAt: new Date().toISOString(),
        });
      }
    } catch {}
  }, 15000);
}

function jsonResponse(status: number, data: Record<string, unknown>) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
