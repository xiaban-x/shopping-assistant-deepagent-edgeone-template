/**
 * Shared utilities for shopping-assistant agent endpoints.
 * Uses ChatOpenAI directly (avoids initChatModel OPENAI_API_KEY env check).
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

// ─── Product Data ───

export interface Product {
  id: string;
  name: string;
  price: number;
  rating: number;
  category: string;
  specs: Record<string, string>;
  inStock: boolean;
}

export const PRODUCTS: Product[] = [
  // Headphones
  { id: "hp-1", name: "Sony WH-1000XM5", price: 349.99, rating: 4.8, category: "headphones", specs: { type: "Over-ear", anc: "Yes", battery: "30h", driver: "30mm", connectivity: "Bluetooth 5.2" }, inStock: true },
  { id: "hp-2", name: "Apple AirPods Max", price: 549.00, rating: 4.6, category: "headphones", specs: { type: "Over-ear", anc: "Yes", battery: "20h", driver: "40mm", connectivity: "Bluetooth 5.0" }, inStock: true },
  { id: "hp-3", name: "Bose QuietComfort Ultra", price: 429.00, rating: 4.7, category: "headphones", specs: { type: "Over-ear", anc: "Yes", battery: "24h", driver: "35mm", connectivity: "Bluetooth 5.3" }, inStock: true },
  { id: "hp-4", name: "Sennheiser Momentum 4", price: 299.95, rating: 4.5, category: "headphones", specs: { type: "Over-ear", anc: "Yes", battery: "60h", driver: "42mm", connectivity: "Bluetooth 5.2" }, inStock: false },
  { id: "hp-5", name: "JBL Tour One M2", price: 249.95, rating: 4.3, category: "headphones", specs: { type: "Over-ear", anc: "Yes", battery: "50h", driver: "40mm", connectivity: "Bluetooth 5.3" }, inStock: true },
  // Phones
  { id: "ph-1", name: "iPhone 16 Pro Max", price: 1199.00, rating: 4.9, category: "phones", specs: { display: "6.9\" OLED", chip: "A18 Pro", camera: "48MP", storage: "256GB", battery: "4685mAh" }, inStock: true },
  { id: "ph-2", name: "Samsung Galaxy S25 Ultra", price: 1299.99, rating: 4.8, category: "phones", specs: { display: "6.8\" AMOLED", chip: "Snapdragon 8 Gen 4", camera: "200MP", storage: "256GB", battery: "5000mAh" }, inStock: true },
  { id: "ph-3", name: "Google Pixel 9 Pro", price: 999.00, rating: 4.7, category: "phones", specs: { display: "6.3\" OLED", chip: "Tensor G4", camera: "50MP", storage: "128GB", battery: "4700mAh" }, inStock: true },
  { id: "ph-4", name: "OnePlus 13", price: 799.00, rating: 4.5, category: "phones", specs: { display: "6.82\" AMOLED", chip: "Snapdragon 8 Gen 4", camera: "50MP", storage: "256GB", battery: "6000mAh" }, inStock: true },
  { id: "ph-5", name: "Xiaomi 15 Pro", price: 699.00, rating: 4.4, category: "phones", specs: { display: "6.73\" AMOLED", chip: "Snapdragon 8 Gen 4", camera: "50MP", storage: "256GB", battery: "5400mAh" }, inStock: false },
  // Laptops
  { id: "lp-1", name: "MacBook Pro 14\" M4 Pro", price: 1999.00, rating: 4.9, category: "laptops", specs: { display: "14.2\" Liquid Retina XDR", cpu: "M4 Pro", ram: "24GB", storage: "512GB SSD", battery: "17h" }, inStock: true },
  { id: "lp-2", name: "Dell XPS 15", price: 1499.99, rating: 4.6, category: "laptops", specs: { display: "15.6\" OLED 3.5K", cpu: "Intel Core Ultra 9", ram: "32GB", storage: "1TB SSD", battery: "13h" }, inStock: true },
  { id: "lp-3", name: "ThinkPad X1 Carbon Gen 12", price: 1349.00, rating: 4.7, category: "laptops", specs: { display: "14\" 2.8K OLED", cpu: "Intel Core Ultra 7", ram: "16GB", storage: "512GB SSD", battery: "15h" }, inStock: true },
  { id: "lp-4", name: "ASUS ROG Zephyrus G16", price: 1799.99, rating: 4.5, category: "laptops", specs: { display: "16\" QHD+ 240Hz", cpu: "Intel Core Ultra 9", ram: "32GB", storage: "1TB SSD", gpu: "RTX 4070" }, inStock: true },
  { id: "lp-5", name: "Framework Laptop 16", price: 1399.00, rating: 4.4, category: "laptops", specs: { display: "16\" 2560x1600", cpu: "AMD Ryzen 9 7940HS", ram: "32GB", storage: "1TB SSD", battery: "12h" }, inStock: false },
];
