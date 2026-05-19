/**
 * Conditional edge functions for routing between graph nodes.
 */
import type { OrderState } from "./state";

/** Route after intent recognition */
export function routeByIntent(
  state: OrderState
): "recommend_products" | "lookup_order" | "general_chat" {
  switch (state.intent) {
    case "browse":
    case "order":
      return "recommend_products";
    case "query_order":
      return "lookup_order";
    default:
      return "general_chat";
  }
}

/** Route after product recommendation */
export function afterRecommend(
  state: OrderState
): "show_specs" | "__end__" {
  if (state.selectedProduct) return "show_specs";
  return "__end__"; // wait for user to pick a product
}

/** Route after specs shown */
export function afterSpecs(
  state: OrderState
): "select_address" | "__end__" {
  if (state.customization) return "select_address";
  return "__end__"; // wait for user to submit customization
}

/** Route after address selection */
export function afterAddress(
  state: OrderState
): "confirm_order" | "__end__" {
  if (state.address) return "confirm_order";
  return "__end__"; // wait for user to choose address
}

/** Route after order confirmation */
export function afterConfirm(
  state: OrderState
): "process_payment" | "__end__" {
  if (state.order?.status === "pending_payment") return "process_payment";
  return "__end__"; // wait for user to confirm
}
