import { postAiJson } from "@/lib/ai/fetchAi";
import { formatMonth } from "@/lib/months";
import { averageScore } from "@/lib/scores";
import type { Review, User } from "@/types";

export type HrContext = {
  employees: User[];
  reviews: Review[];
  month: string;
};

function validateResponse(data: unknown): string | null {
  if (typeof data !== "object" || data === null || !("answer" in data)) {
    return null;
  }
  const { answer } = data;
  return typeof answer === "string" && answer.trim().length > 0
    ? answer.trim()
    : null;
}

function computeHrFacts(context: HrContext) {
  const monthReviews = context.reviews.filter(
    (review) => review.reviewMonth === context.month,
  );
  const reviewedIds = new Set(monthReviews.map((review) => review.employeeId));

  const pendingNames = context.employees
    .filter((emp) => !reviewedIds.has(emp.id))
    .map((emp) => emp.name);

  const reviewedNames = context.employees
    .filter((emp) => reviewedIds.has(emp.id))
    .map((emp) => emp.name);

  const employeeSummaries = context.employees.map((emp) => {
    const empReviews = context.reviews
      .filter((review) => review.employeeId === emp.id)
      .sort((a, b) => a.reviewMonth.localeCompare(b.reviewMonth));

    const earliest = empReviews[0];
    const latest = empReviews[empReviews.length - 1];
    const earliestAvg = earliest ? averageScore(earliest) : null;
    const latestAvg = latest ? averageScore(latest) : null;
    const delta =
      earliestAvg !== null && latestAvg !== null && empReviews.length >= 2
        ? Math.round((latestAvg - earliestAvg) * 10) / 10
        : null;

    return {
      name: emp.name,
      reviewCount: empReviews.length,
      reviewedInSelectedMonth: reviewedIds.has(emp.id),
      latestMonth: latest ? formatMonth(latest.reviewMonth) : null,
      latestAverage: latestAvg,
      earliestAverage: earliestAvg,
      scoreChange: delta,
      latestScores: latest
        ? {
            outputQuality: latest.outputQuality,
            attendance: latest.attendance,
            teamwork: latest.teamwork,
          }
        : null,
    };
  });

  const withLatest = employeeSummaries.filter(
    (item): item is typeof item & { latestAverage: number; latestMonth: string } =>
      item.latestAverage !== null && item.latestMonth !== null,
  );

  const lowestRecent = [...withLatest]
    .sort((a, b) => a.latestAverage - b.latestAverage)
    .slice(0, 5)
    .map((item) => ({
      name: item.name,
      average: item.latestAverage,
      month: item.latestMonth,
    }));

  const highestRecent = [...withLatest]
    .sort((a, b) => b.latestAverage - a.latestAverage)
    .slice(0, 5)
    .map((item) => ({
      name: item.name,
      average: item.latestAverage,
      month: item.latestMonth,
    }));

  const withDelta = employeeSummaries.filter(
    (item): item is typeof item & { scoreChange: number } =>
      item.scoreChange !== null,
  );

  const biggestImprovers = [...withDelta]
    .filter((item) => item.scoreChange > 0)
    .sort((a, b) => b.scoreChange - a.scoreChange)
    .slice(0, 5)
    .map((item) => ({
      name: item.name,
      from: item.earliestAverage,
      to: item.latestAverage,
      change: item.scoreChange,
    }));

  const declines = [...withDelta]
    .filter((item) => item.scoreChange < 0)
    .sort((a, b) => a.scoreChange - b.scoreChange)
    .slice(0, 5)
    .map((item) => ({
      name: item.name,
      from: item.earliestAverage,
      to: item.latestAverage,
      change: item.scoreChange,
    }));

  return {
    selectedMonth: formatMonth(context.month),
    totalEmployees: context.employees.length,
    reviewedCount: reviewedNames.length,
    pendingCount: pendingNames.length,
    pendingNames,
    reviewedNames,
    lowestRecent,
    highestRecent,
    biggestImprovers,
    declines,
    employeeSummaries,
  };
}

export async function askHrAssistant(
  question: string,
  context: HrContext,
): Promise<string> {
  const facts = computeHrFacts(context);
  return postAiJson("/api/ai/hr-assistant", { question, facts }, validateResponse);
}
