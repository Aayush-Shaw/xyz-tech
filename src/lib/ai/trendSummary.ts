import { postAiJson } from "@/lib/ai/fetchAi";
import { formatMonth } from "@/lib/months";
import type { Review } from "@/types";

function validateResponse(data: unknown): string | null {
  if (typeof data !== "object" || data === null || !("summary" in data)) {
    return null;
  }
  const { summary } = data;
  return typeof summary === "string" && summary.trim().length > 0
    ? summary.trim()
    : null;
}

export async function summarizeTrend(
  employeeName: string,
  reviews: Review[],
): Promise<string> {
  if (reviews.length < 2) {
    return "A summary appears after your second review.";
  }

  const recent = reviews.slice(0, 3).map((review) => ({
    month: formatMonth(review.reviewMonth),
    outputQuality: review.outputQuality,
    attendance: review.attendance,
    teamwork: review.teamwork,
    comment: review.comment,
  }));

  return postAiJson(
    "/api/ai/trend-summary",
    { employeeName, reviews: recent },
    validateResponse,
  );
}
