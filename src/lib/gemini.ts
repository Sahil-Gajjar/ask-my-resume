import { ApiError, GoogleGenAI, type GenerateContentParameters } from "@google/genai";

const DEFAULT_MODELS = "gemini-3.5-flash-lite,gemini-helium,gemini-4-hydrogen";

/** Models to try, in order. Free limits are counted separately for each one. */
const models = (process.env.GEMINI_MODELS || DEFAULT_MODELS)
  .split(",")
  .map((name) => name.trim())
  .filter(Boolean);

// When each used-up model can be tried again. Held in memory, per server instance.
const pausedUntil = new Map<string, number>();

/** Google says how long to wait, for example "retryDelay": "8929s". */
function retryDelayMs(error: ApiError) {
  const seconds = Number(error.message.match(/"retryDelay":\s*"(\d+)/)?.[1]);
  return (seconds || 60) * 1_000;
}

class NoModelAvailable extends Error {
  constructor(readonly reason: "limit" | "busy") {
    super(`No Gemini model available: ${reason}`);
  }
}

/**
 * Starts an answer with the first model that accepts the request. It moves on
 * when a model is at its limit (429), overloaded (503) or retired (404).
 */
export async function startAnswer(apiKey: string, request: Omit<GenerateContentParameters, "model">) {
  const ai = new GoogleGenAI({ apiKey });
  let reason: "limit" | "busy" = "limit";

  for (const model of models) {
    if ((pausedUntil.get(model) ?? 0) > Date.now()) continue;
    try {
      const stream = await ai.models.generateContentStream({ ...request, model });
      // Wait for the first part, because errors can also arrive here.
      return { first: await stream.next(), stream };
    } catch (error) {
      if (!(error instanceof ApiError) || ![404, 429, 503].includes(error.status)) throw error;
      console.warn(`${model} returned ${error.status}, trying the next model`);
      if (error.status === 429) pausedUntil.set(model, Date.now() + retryDelayMs(error));
      if (error.status === 404) pausedUntil.set(model, Date.now() + 3_600_000);
      if (error.status === 503) reason = "busy";
    }
  }
  throw new NoModelAvailable(reason);
}

/** Turns a Gemini error into a message the visitor can act on. */
export function aiFailure(error: unknown, request: Request) {
  const fail = (message: string, status: number) => Response.json({ error: message }, { status });
  if (request.signal.aborted) return new Response(null, { status: 499 });
  if (error instanceof NoModelAvailable && error.reason === "busy") {
    return fail("Gemini is busy right now. Please try again in a moment.", 503);
  }
  // The limit can also be reached partway through a reply.
  if (error instanceof NoModelAvailable || (error instanceof ApiError && error.status === 429)) {
    return fail("The free AI limit has been reached. Please try again later.", 429);
  }
  // Never log the resume, question or job description.
  console.error("Gemini request failed:", error instanceof ApiError ? error.status : error instanceof Error ? error.name : "unknown");
  return fail("The AI service didn't respond properly. Please try again.", 502);
}
