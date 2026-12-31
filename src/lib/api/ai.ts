import { apiFetch } from "@/lib/api/client";
import type { AiHarvestAssistantData, AiHistoryMessage } from "@/types/api";

export const AI_MAX_MESSAGE_LENGTH = 600;
export const AI_SUGGESTED_QUESTIONS = [
  "Which mango batches can I pre-order right now?",
  "Show me the cheapest open harvests per kg.",
  "What is being harvested soonest, and from which districts?",
  "Which batches are a good fit for a 10 kg order?",
  "Is there any river fish, honey or dairy available?",
  "How does pre-ordering and payment work on KrishiHaat?",
] as const;

/**
 * POST /api/ai/harvest-assistant — sends a buyer question (plus short history)
 * to KrishiHaat's own server. The browser never talks to Gemini directly.
 */
export async function askHarvestAssistant(
  payload: { message: string; history: AiHistoryMessage[] },
  token: string,
  signal?: AbortSignal,
): Promise<AiHarvestAssistantData> {
  const response = await apiFetch<AiHarvestAssistantData>("/ai/harvest-assistant", {
    method: "POST",
    json: payload,
    token,
    signal,
  });
  return response.data;
}
