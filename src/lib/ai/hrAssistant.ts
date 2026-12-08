import { withMinDelay } from "@/lib/delay";
import { formatMonth } from "@/lib/months";
import { averageScore } from "@/lib/scores";
import type { Review, User } from "@/types";

export type HrContext = {
  employees: User[];
  reviews: Review[];
  month: string;
};

function compareOldestFirst(a: Review, b: Review): number {
  return a.reviewMonth.localeCompare(b.reviewMonth);
}

export async function askHrAssistant(
  question: string,
  context: HrContext,
): Promise<string> {
  return withMinDelay(
    Promise.resolve().then(() => {
      const q = question.toLowerCase();
      const monthLabel = formatMonth(context.month);
      const monthReviews = context.reviews.filter(
        (review) => review.reviewMonth === context.month,
      );
      const reviewedIds = new Set(monthReviews.map((review) => review.employeeId));
      const pending = context.employees.filter((emp) => !reviewedIds.has(emp.id));

      if (/pending|hasn't|hasnt|not reviewed|missing|left|remaining/.test(q)) {
        if (pending.length === 0) {
          return `Everyone on the team (${context.employees.length} of ${context.employees.length}) has already been reviewed for ${monthLabel}.`;
        }
        const names = pending.map((emp) => emp.name).join(", ");
        return `${pending.length} of ${context.employees.length} employees are still pending for ${monthLabel}: ${names}.`;
      }

      if (/lowest|struggl|worst|low score|concern/.test(q)) {
        const latestByEmployee = new Map<number, Review>();
        for (const review of context.reviews) {
          const existing = latestByEmployee.get(review.employeeId);
          if (!existing || review.reviewMonth > existing.reviewMonth) {
            latestByEmployee.set(review.employeeId, review);
          }
        }

        const ranked = context.employees
          .map((emp) => {
            const latest = latestByEmployee.get(emp.id);
            return latest ? { name: emp.name, avg: averageScore(latest), month: latest.reviewMonth } : null;
          })
          .filter((item): item is { name: string; avg: number; month: string } => item !== null)
          .sort((a, b) => a.avg - b.avg);

        const bottom = ranked.slice(0, 3);
        if (bottom.length === 0) {
          return "There are no submitted reviews yet to compare scores.";
        }
        const summary = bottom
          .map((item) => `${item.name} (${item.avg.toFixed(1)} in ${formatMonth(item.month)})`)
          .join(", ");
        return `Lowest recent scores: ${summary}.`;
      }

      if (/improv|growth|progress|most/.test(q)) {
        const improvements = context.employees
          .map((emp) => {
            const empReviews = context.reviews
              .filter((r) => r.employeeId === emp.id)
              .sort(compareOldestFirst);
            const first = empReviews[0];
            const last = empReviews[empReviews.length - 1];
            if (!first || !last || empReviews.length < 2) {
              return null;
            }
            const delta = Math.round((averageScore(last) - averageScore(first)) * 10) / 10;
            return {
              name: emp.name,
              delta,
              from: averageScore(first),
              to: averageScore(last),
            };
          })
          .filter((item): item is { name: string; delta: number; from: number; to: number } => item !== null)
          .sort((a, b) => b.delta - a.delta);

        const top = improvements[0];
        if (!top || top.delta <= 0) {
          return "No employee shows a multi-month score increase across available reviews yet.";
        }
        return `${top.name} improved the most, rising from ${top.from.toFixed(1)} to ${top.to.toFixed(1)} (+${top.delta.toFixed(1)}).`;
      }

      const mentionedEmployee = context.employees.find((emp) =>
        q.includes((emp.name.split(" ")[0] ?? emp.name).toLowerCase()),
      );
      if (mentionedEmployee) {
        const empReviews = context.reviews
          .filter((r) => r.employeeId === mentionedEmployee.id)
          .sort((a, b) => b.reviewMonth.localeCompare(a.reviewMonth));
        const latest = empReviews[0];
        if (!latest) {
          return `${mentionedEmployee.name} has no submitted reviews yet.`;
        }
        return `${mentionedEmployee.name} has ${empReviews.length} review(s); latest is ${formatMonth(latest.reviewMonth)} at ${averageScore(latest).toFixed(1)} overall.`;
      }

      return `For ${monthLabel}, ${monthReviews.length} of ${context.employees.length} employees have been reviewed. Try asking who is pending, who has the lowest scores, or who improved the most.`;
    }),
    1400,
  );
}
