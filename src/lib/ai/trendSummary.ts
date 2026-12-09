import { postAiJson } from "@/lib/ai/fetchAi";
import { formatMonth } from "@/lib/months";
import { averageScore } from "@/lib/scores";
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

  const recent = [...reviews]
    .sort((a, b) => b.reviewMonth.localeCompare(a.reviewMonth))
    .slice(0, 3);
  const latest = recent[0];
  const earliest = recent[recent.length - 1];
  if (!latest || !earliest) {
    return "A summary appears after your second review.";
  }

  const facts = {
    reviewCount: recent.length,
    latestMonth: formatMonth(latest.reviewMonth),
    earliestMonth: formatMonth(earliest.reviewMonth),
    latestAverage: averageScore(latest),
    earliestAverage: averageScore(earliest),
    changes: {
      outputQuality: latest.outputQuality - earliest.outputQuality,
      attendance: latest.attendance - earliest.attendance,
      teamwork: latest.teamwork - earliest.teamwork,
    },
  };

  const snippets = recent.map((review) => ({
    month: formatMonth(review.reviewMonth),
    outputQuality: review.outputQuality,
    attendance: review.attendance,
    teamwork: review.teamwork,
    comment: review.comment,
  }));

  return postAiJson(
    "/api/ai/trend-summary",
    { employeeName, facts, reviews: snippets },
    validateResponse,
  );
}
