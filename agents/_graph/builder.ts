/**
 * Build and compile the LangGraph ordering workflow.
 *
 * Graph structure:
 *   START → intent_recognition → [conditional: routeByIntent]
 *     ├── recommend_products → [afterRecommend] → show_specs → ...
 *     ├── lookup_order → END
 *     └── general_chat → END
 *
 * Uses langgraphCheckpointer for automatic state persistence between requests.
 */
import { StateGraph, START, END } from "@langchain/langgraph";
import { OrderGraphState } from "./state";
import {
  intentRecognition,
  recommendProducts,
  showSpecs,
  selectAddress,
  confirmOrder,
  processPayment,
  completeOrder,
  lookupOrder,
  generalChat,
} from "./nodes";
import {
  routeByIntent,
  afterRecommend,
  afterSpecs,
  afterAddress,
  afterConfirm,
} from "./edges";

export function buildOrderGraph(checkpointer?: any) {
  const graph = new StateGraph(OrderGraphState)
    // Nodes
    .addNode("intent_recognition", intentRecognition)
    .addNode("recommend_products", recommendProducts)
    .addNode("show_specs", showSpecs)
    .addNode("select_address", selectAddress)
    .addNode("confirm_order", confirmOrder)
    .addNode("process_payment", processPayment)
    .addNode("complete_order", completeOrder)
    .addNode("lookup_order", lookupOrder)
    .addNode("general_chat", generalChat)
    // Entry edge
    .addEdge(START, "intent_recognition")
    // Intent routing
    .addConditionalEdges("intent_recognition", routeByIntent, {
      recommend_products: "recommend_products",
      lookup_order: "lookup_order",
      general_chat: "general_chat",
    })
    // After recommendation: either user picked a product or we wait
    .addConditionalEdges("recommend_products", afterRecommend, {
      show_specs: "show_specs",
      __end__: END,
    })
    // After specs: either customization provided or we wait
    .addConditionalEdges("show_specs", afterSpecs, {
      select_address: "select_address",
      __end__: END,
    })
    // After address: either address chosen or we wait
    .addConditionalEdges("select_address", afterAddress, {
      confirm_order: "confirm_order",
      __end__: END,
    })
    // After order confirmation: either confirmed or we wait
    .addConditionalEdges("confirm_order", afterConfirm, {
      process_payment: "process_payment",
      __end__: END,
    })
    // Payment → Complete → END
    .addEdge("process_payment", "complete_order")
    .addEdge("complete_order", END)
    // Terminal nodes
    .addEdge("lookup_order", END)
    .addEdge("general_chat", END);

  return graph.compile(checkpointer ? { checkpointer } : undefined);
}
