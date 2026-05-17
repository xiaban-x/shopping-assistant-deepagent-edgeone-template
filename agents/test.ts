import { createModel, createLogger } from "./_shared";

const logger = createLogger("test");

export async function onRequest(context: any) {
  const { request } = context;
  const { message } = request?.body ?? {};
  logger.log("test message:", message);

  if (!message) {
    return new Response(JSON.stringify({ error: "Missing message" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const model = createModel();
    const modelName = process.env.AI_MODEL || "@Pages/deepseek-v4-flash";
    logger.log("Using model:", modelName);

    const response = await model.invoke([
      { role: "system", content: "You are a test assistant. Reply with a short sentence to confirm you are working." },
      { role: "user", content: message },
    ]);

    const reply = typeof response.content === "string"
      ? response.content
      : (response.content as any[]).filter(c => c.type === "text").map(c => c.text).join("");

    logger.log("Reply:", reply);

    return new Response(JSON.stringify({ status: "ok", model: modelName, reply }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e: any) {
    logger.error("Error:", e.message);
    return new Response(JSON.stringify({ status: "error", model: process.env.AI_MODEL || "@Pages/deepseek-v4-flash", error: e.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
