import { PRODUCTS } from "./_shared";

export async function onRequest(context: any) {
  const { request } = context;
  const { productId, quantity } = request?.body ?? {};

  if (!productId || !quantity) {
    return new Response(JSON.stringify({ error: "Missing productId or quantity" }), {
      status: 400,
      headers: { "Content-Type": "application/json; charset=UTF-8" },
    });
  }

  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) {
    return new Response(JSON.stringify({ error: "Product not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json; charset=UTF-8" },
    });
  }

  if (!product.inStock) {
    return new Response(JSON.stringify({ error: "Product is out of stock" }), {
      status: 409,
      headers: { "Content-Type": "application/json; charset=UTF-8" },
    });
  }

  const orderId = `ORD-${Date.now().toString(36).toUpperCase()}`;
  const total = product.price * quantity;

  return new Response(JSON.stringify({
    orderId,
    product: product.name,
    productId: product.id,
    quantity,
    unitPrice: product.price,
    total,
    status: "confirmed",
    estimatedDelivery: "2-3 business days",
    createdAt: new Date().toISOString(),
  }), {
    status: 200,
    headers: { "Content-Type": "application/json; charset=UTF-8" },
  });
}
