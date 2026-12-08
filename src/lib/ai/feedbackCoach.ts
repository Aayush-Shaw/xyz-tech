import { withMinDelay } from "@/lib/delay";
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

export async function improveFeedback(
  input: FeedbackCoachInput,
): Promise<FeedbackCoachResult> {
  return withMinDelay(
    Promise.resolve().then(() => {
      const firstName = input.employeeName.split(" ")[0] ?? input.employeeName;
      const base = input.comment.trim().replace(/[.!?]+$/, "");
      const tips: string[] = [];

      const scoredEntries = [
        { label: "output quality", score: input.outputQuality },
        { label: "attendance", score: input.attendance },
        { label: "teamwork", score: input.teamwork },
      ].filter((item): item is { label: string; score: Score } => item.score !== null);

      const lowAreas = scoredEntries.filter((item) => item.score <= 3);
      const strongAreas = scoredEntries.filter((item) => item.score >= 4);

      const firstLow = lowAreas[0];

      if (base.length < 45) {
        tips.push("Mention one concrete task or sprint outcome from this month.");
      }
      if (firstLow) {
        tips.push(`Explain what can raise ${firstLow.label} next month.`);
      } else {
        tips.push("Call out one habit worth keeping into the next sprint.");
      }
      if (!/next|month|focus|continue|goal/i.test(base)) {
        tips.push("Close with a clear expectation for next month.");
      }

      const strengthClause =
        strongAreas.length > 0
          ? `, especially in ${strongAreas.map((a) => a.label).join(" and ")}`
          : "";

      const focusClause = firstLow
        ? ` For next month, prioritize ${firstLow.label} by flagging blockers early and keeping handoffs predictable.`
        : " Next month, keep building on this consistency by taking ownership of end-to-end delivery.";

      const improved = `${firstName} showed solid follow-through this month (${base})${strengthClause}.${focusClause}`;

      return {
        improved: improved.slice(0, 500),
        tips: tips.slice(0, 3),
      };
    }),
    1300,
  );
}
