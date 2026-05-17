import { createLogger } from "./_shared";

const logger = createLogger("stop");

export async function onRequest(context: any) {
  const { conversation_id: conversationId } = context;
  logger.log("Stopping active run for conversation:", conversationId);

  try {
    const result = await context.utils.abortActiveRun(conversationId);
    logger.log("Abort result:", result);

    return new Response(JSON.stringify({
      status: result.aborted ? "stopped" : "no_active_run",
      conversationId,
      runId: result.run_id || null,
      timestamp: new Date().toISOString(),
    }), {
      status: 200,
      headers: { "Content-Type": "application/json; charset=UTF-8" },
    });
  } catch (e) {
    const error = e as Error;
    logger.error("Abort failed:", error.message);
    return new Response(JSON.stringify({
      status: "error",
      error: error.message,
      timestamp: new Date().toISOString(),
    }), {
      status: 500,
      headers: { "Content-Type": "application/json; charset=UTF-8" },
    });
  }
}
