import { postAiJson } from "@/lib/ai/fetchAi";
import type { Score } from "@/types";

export type ConsistencyInput = {
  outputQuality: Score;
  attendance: Score;
  teamwork: Score;
  comment: string;
};

export type ConsistencyResult = {
  isConsistent: boolean;
  message: string | null;
};

function validateResponse(data: unknown): ConsistencyResult | null {
  if (typeof data !== "object" || data === null) {
    return null;
  }
  const obj = data as Record<string, unknown>;
  if (typeof obj.isConsistent !== "boolean") {
    return null;
  }
  if (obj.isConsistent) {
    return { isConsistent: true, message: null };
  }
  if (typeof obj.message !== "string" || !obj.message.trim()) {
    return null;
  }
  return {
    isConsistent: false,
    message: obj.message.trim(),
  };
}

export async function checkConsistency(
  input: ConsistencyInput,
): Promise<ConsistencyResult> {
  return postAiJson("/api/ai/consistency-check", input, validateResponse);
}
