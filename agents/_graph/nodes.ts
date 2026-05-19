/**
 * Graph node implementations for the ordering workflow.
 * Each node takes state and returns a partial state update.
 */
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { createModel, createLogger, type Order } from "../_shared";
import {
  PRODUCTS,
  SHOPS,
  CUSTOMIZATION_OPTIONS,
  DEFAULT_ADDRESSES,
  getProductById,
  getShopById,
  searchProducts,
  getPopularProducts,
  calculatePrice,
  type DrinkProduct,
} from "../_data/products";
import type { OrderState } from "./state";

const logger = createLogger("graph-nodes");

// ─── Intent Recognition ───

export async function intentRecognition(
  state: OrderState
): Promise<Partial<OrderState>> {
  const input = state.userInput;

  // Check for structured actions first (from card interactions)
  try {
    const parsed = JSON.parse(input);
    if (parsed.action) {
      return handleStructuredAction(parsed, state);
    }
  } catch {
    // Not JSON, proceed with NLP intent recognition
  }

  const model = createModel();
  const response = await model.invoke([
    new SystemMessage(
      `你是一个意图识别器。根据用户的消息，判断意图类别。只返回以下之一：
- browse: 用户想浏览、推荐、搜索饮品（如"推荐奶茶"、"有什么好喝的"、"我想喝点什么"）
- order: 用户明确要点单/购买（如"我要一杯"、"帮我点"、"下单"）
- query_order: 用户查询订单状态（如"我的订单"、"配送到哪了"）
- general: 其他闲聊或无关请求

只回复一个单词：browse、order、query_order 或 general`
    ),
    new HumanMessage(input),
  ]);

  const text =
    typeof response.content === "string" ? response.content.trim().toLowerCase() : "general";

  let intent: OrderState["intent"] = "general";
  if (text.includes("browse")) intent = "browse";
  else if (text.includes("order")) intent = "order";
  else if (text.includes("query_order")) intent = "query_order";

  logger.log(`Intent recognized: ${intent} for input: "${input.slice(0, 40)}..."`);
  return { intent, step: "intent_recognition" };
}

/** Handle structured actions from frontend card interactions */
function handleStructuredAction(
  action: Record<string, unknown>,
  state: OrderState
): Partial<OrderState> {
  switch (action.action) {
    case "select_product": {
      const product = getProductById(action.productId as string);
      if (product) {
        // 直接跳到 show_specs：设置 intent=order + selectedProduct
        return {
          intent: "order",
          selectedProduct: product,
          step: "product_selected",
        };
      }
      return { intent: "browse", step: "intent_recognition" };
    }
    case "submit_customization": {
      // 直接跳到 select_address
      return {
        intent: "order",
        selectedProduct: state.selectedProduct,
        customization: action.customization as OrderState["customization"],
        step: "customization_done",
      };
    }
    case "select_address": {
      const addr = DEFAULT_ADDRESSES.find((a) => a.id === action.addressId);
      if (addr) {
        // 直接跳到 confirm_order
        return {
          intent: "order",
          selectedProduct: state.selectedProduct,
          customization: state.customization,
          address: addr,
          step: "address_selected",
        };
      }
      return { intent: "order", step: "select_address" };
    }
    case "confirm_order": {
      // 用户确认订单 → 设置 pending_payment 触发支付流程
      const order = state.order;
      if (order) {
        return {
          intent: "order",
          selectedProduct: state.selectedProduct,
          customization: state.customization,
          address: state.address,
          order: { ...order, status: "pending_payment" },
          step: "order_confirmed",
        };
      }
      // 没有 order 说明状态丢失，重新走流程
      return { intent: "browse", step: "intent_recognition" };
    }
    case "submit_payment": {
      return {
        intent: "order",
        selectedProduct: state.selectedProduct,
        customization: state.customization,
        address: state.address,
        order: state.order,
        paymentStatus: "processing",
        step: "payment_processing",
      };
    }
    default:
      return { intent: "general" };
  }
}

// ─── Recommend Products ───

export async function recommendProducts(
  state: OrderState
): Promise<Partial<OrderState>> {
  const input = state.userInput;
  let products: DrinkProduct[];

  // If user already selected a product via action, skip recommendation
  if (state.selectedProduct) {
    return {
      recommendedProducts: [],
      step: "recommend_products",
      aiResponse: "",
    };
  }

  // Try keyword search first
  const keywords = extractKeywords(input);
  if (keywords.length > 0) {
    products = searchProducts(keywords.join(" "));
  } else {
    products = getPopularProducts(6);
  }

  // If no results from search, fall back to popular
  if (products.length === 0) {
    products = getPopularProducts(6);
  }

  // Generate AI recommendation text
  const model = createModel();
  const productList = products
    .slice(0, 6)
    .map((p) => {
      const shop = getShopById(p.shopId);
      return `- ${p.name}（${shop?.name}）¥${p.basePrice} | 销量${p.salesCount} | ${p.tags.join("、")}`;
    })
    .join("\n");

  const response = await model.invoke([
    new SystemMessage(
      `你是一个奶茶推荐助手。用户想喝饮品，根据搜索结果用2-3句话推荐，语气亲切活泼。
不要列出全部商品，只需要说一两句推荐理由。商品列表会以卡片形式展示。`
    ),
    new HumanMessage(
      `用户说：「${input}」\n\n找到的饮品：\n${productList}`
    ),
  ]);

  const aiText =
    typeof response.content === "string" ? response.content : "为你找到了以下好喝的饮品~";

  return {
    recommendedProducts: products.slice(0, 6),
    step: "recommend_products",
    aiResponse: aiText,
    waitingForUser: true,
  };
}

// ─── Show Specs ───

export async function showSpecs(
  state: OrderState
): Promise<Partial<OrderState>> {
  if (!state.selectedProduct) {
    return { step: "show_specs", aiResponse: "请先选择一款饮品~" };
  }

  // If customization already provided, pass through (don't wait)
  if (state.customization) {
    return { step: "show_specs", aiResponse: "" };
  }

  const product = state.selectedProduct;
  const shop = getShopById(product.shopId);

  return {
    step: "show_specs",
    aiResponse: `好的！你选了「${product.name}」（${shop?.name}），来选择你喜欢的口味吧~`,
    waitingForUser: true,
  };
}

// ─── Select Address ───

export async function selectAddress(
  state: OrderState
): Promise<Partial<OrderState>> {
  // If address already provided, pass through
  if (state.address) {
    return { step: "select_address", aiResponse: "" };
  }

  return {
    savedAddresses: DEFAULT_ADDRESSES,
    step: "select_address",
    aiResponse: "选好规格了！现在选择配送地址~",
    waitingForUser: true,
  };
}

// ─── Confirm Order ───

export async function confirmOrder(
  state: OrderState
): Promise<Partial<OrderState>> {
  // If order is already pending_payment (user confirmed), pass through
  if (state.order?.status === "pending_payment") {
    return { order: state.order, step: "confirm_order", aiResponse: "" };
  }

  if (!state.selectedProduct || !state.customization || !state.address) {
    return { step: "confirm_order", aiResponse: "订单信息不完整，请重新选择" };
  }

  const product = state.selectedProduct;
  const shop = getShopById(product.shopId);
  const unitPrice = calculatePrice(
    product,
    state.customization.size,
    state.customization.toppings
  );

  const order: Order = {
    orderId: `MT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    items: [
      {
        productId: product.id,
        productName: product.name,
        shopId: product.shopId,
        shopName: shop?.name || "",
        customization: state.customization,
        quantity: 1,
        unitPrice,
        totalPrice: unitPrice,
      },
    ],
    address: state.address,
    subtotal: unitPrice,
    deliveryFee: shop?.deliveryFee || 3,
    totalAmount: unitPrice + (shop?.deliveryFee || 3),
    status: "created",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    estimatedDelivery: shop?.deliveryTime,
  };

  return {
    order,
    step: "confirm_order",
    aiResponse: "请确认你的订单信息：",
    waitingForUser: true,
  };
}

// ─── Process Payment ───

export async function processPayment(
  state: OrderState
): Promise<Partial<OrderState>> {
  if (!state.order) {
    return { step: "process_payment", aiResponse: "找不到订单信息" };
  }

  // Simulate payment (in real app this would call payment gateway)
  return {
    order: { ...state.order, status: "pending_payment" },
    step: "process_payment",
    aiResponse: "请选择支付方式完成支付：",
    waitingForUser: true,
  };
}

// ─── Complete Order ───

export async function completeOrder(
  state: OrderState
): Promise<Partial<OrderState>> {
  if (!state.order) {
    return { step: "complete_order", aiResponse: "找不到订单信息" };
  }

  const completedOrder: Order = {
    ...state.order,
    status: "paid",
    paymentMethod: "wechat_pay",
    updatedAt: new Date().toISOString(),
  };

  // NOTE: Order persistence is handled by chat.ts via context.store after graph completes
  logger.log(`Order completed: ${completedOrder.orderId}`);

  return {
    order: completedOrder,
    paymentStatus: "completed",
    step: "complete_order",
    aiResponse: `支付成功！订单号 ${completedOrder.orderId}，预计 ${completedOrder.estimatedDelivery} 送达~`,
    waitingForUser: false,
  };
}

// ─── Lookup Order ───

export async function lookupOrder(
  state: OrderState
): Promise<Partial<OrderState>> {
  // Try to find order from blob or return latest from state
  if (state.order) {
    return {
      step: "lookup_order",
      aiResponse: `你的订单 ${state.order.orderId} 当前状态：${getStatusText(state.order.status)}`,
    };
  }

  return {
    step: "lookup_order",
    aiResponse: "暂时没有找到你的订单记录。你可以开始点一杯新的奶茶~",
  };
}

// ─── General Chat ───

export async function generalChat(
  state: OrderState
): Promise<Partial<OrderState>> {
  const model = createModel();
  const response = await model.invoke([
    new SystemMessage(
      `你是一个友好的奶茶店助手。你可以：
1. 推荐饮品（如果用户想喝什么）
2. 帮助下单
3. 查询订单
回答要简短亲切，引导用户进行上述操作。`
    ),
    new HumanMessage(state.userInput),
  ]);

  const text =
    typeof response.content === "string"
      ? response.content
      : "有什么可以帮你的？试试说「推荐奶茶」或「我想喝点什么」~";

  return { step: "general_chat", aiResponse: text };
}

// ─── Helpers ───

function extractKeywords(input: string): string[] {
  const keywords: string[] = [];
  const milkTeaTerms = [
    "奶茶", "珍珠", "波霸", "芋圆", "椰果", "布丁",
    "果茶", "水果茶", "水果", "柠檬", "葡萄", "芒果", "杨梅", "草莓", "百香",
    "咖啡", "拿铁", "美式", "抹茶", "椰",
    "少糖", "无糖", "去冰", "热",
  ];
  for (const term of milkTeaTerms) {
    if (input.includes(term)) keywords.push(term);
  }
  return keywords;
}

function getStatusText(status: Order["status"]): string {
  const map: Record<Order["status"], string> = {
    created: "已创建",
    pending_payment: "待支付",
    paid: "已支付",
    preparing: "制作中",
    delivering: "配送中",
    completed: "已完成",
  };
  return map[status] || status;
}
