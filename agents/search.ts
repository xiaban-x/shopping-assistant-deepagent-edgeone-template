import { PRODUCTS } from "./_shared";

export async function onRequest(context: any) {
  const { request } = context;
  const { query, maxPrice, category } = request?.body ?? {};

  if (!query) {
    return new Response(JSON.stringify({ error: "Missing query parameter" }), {
      status: 400,
      headers: { "Content-Type": "application/json; charset=UTF-8" },
    });
  }

  let results = [...PRODUCTS];

  if (category) {
    results = results.filter(p => p.category === category.toLowerCase());
  }

  if (maxPrice) {
    results = results.filter(p => p.price <= maxPrice);
  }

  const keywords = query.toLowerCase().split(/\s+/);
  results = results.filter(p => {
    const searchText = `${p.name} ${p.category} ${Object.values(p.specs).join(" ")}`.toLowerCase();
    return keywords.some((kw: string) => searchText.includes(kw));
  });

  return new Response(JSON.stringify({ products: results, total: results.length }), {
    status: 200,
    headers: { "Content-Type": "application/json; charset=UTF-8" },
  });
}
