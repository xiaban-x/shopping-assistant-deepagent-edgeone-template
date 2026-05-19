/**
 * LangGraph State Schema for the milk tea ordering workflow.
 */
import { Annotation } from "@langchain/langgraph";
import type { DrinkProduct, Address } from "../_data/products";
import type { Order } from "../_shared";

export const OrderGraphState = Annotation.Root({
  // User input for this turn
  userInput: Annotation<string>({ reducer: (_, n) => n, default: () => "" }),

  // Intent routing
  intent: Annotation<
    "browse" | "order" | "query_order" | "general" | null
  >({ reducer: (_, n) => n, default: () => null }),

  // Product selection
  recommendedProducts: Annotation<DrinkProduct[]>({
    reducer: (_, n) => n,
    default: () => [],
  }),
  selectedProduct: Annotation<DrinkProduct | null>({
    reducer: (_, n) => n,
    default: () => null,
  }),

  // Customization
  customization: Annotation<{
    sweetness: string;
    ice: string;
    size: string;
    toppings: string[];
  } | null>({ reducer: (_, n) => n, default: () => null }),

  // Address
  savedAddresses: Annotation<Address[]>({
    reducer: (_, n) => n,
    default: () => [],
  }),
  address: Annotation<Address | null>({
    reducer: (_, n) => n,
    default: () => null,
  }),

  // Order
  order: Annotation<Order | null>({ reducer: (_, n) => n, default: () => null }),

  // Payment
  paymentStatus: Annotation<
    "pending" | "processing" | "completed" | "failed" | null
  >({ reducer: (_, n) => n, default: () => null }),

  // AI response text
  aiResponse: Annotation<string>({ reducer: (_, n) => n, default: () => "" }),

  // Current workflow step (for UI tracking)
  step: Annotation<string>({ reducer: (_, n) => n, default: () => "start" }),

  // Whether the graph should halt and wait for user input
  waitingForUser: Annotation<boolean>({
    reducer: (_, n) => n,
    default: () => false,
  }),
});

export type OrderState = typeof OrderGraphState.State;
