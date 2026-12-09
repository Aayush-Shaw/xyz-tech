import { postAiJson } from "@/lib/ai/fetchAi";
import type { Score } from "@/types";

export type FeedbackCoachInput = {
  employeeName: string;
  outputQuality: Score | null;
  attendance: Score | null;
  teamwork: Score | null;
  comment: string;
};

export type FeedbackCoachResult = {
  improved: string;
  tips: string[];
};

function validateResponse(data: unknown): FeedbackCoachResult | null {
  if (typeof data !== "object" || data === null) {
    return null;
  }
  const obj = data as Record<string, unknown>;
  if (typeof obj.improved !== "string" || !obj.improved.trim()) {
    return null;
  }
  if (!Array.isArray(obj.tips)) {
    return null;
  }
  const tips = obj.tips
    .filter((tip): tip is string => typeof tip === "string" && tip.trim().length > 0)
    .map((tip) => tip.trim())
    .slice(0, 3);

  return {
    improved: obj.improved.trim(),
    tips,
  };
}

export async function improveFeedback(
  input: FeedbackCoachInput,
): Promise<FeedbackCoachResult> {
  return postAiJson("/api/ai/feedback-coach", input, validateResponse);
}
