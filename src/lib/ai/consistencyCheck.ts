import { withMinDelay } from "@/lib/delay";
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

const NEGATIVE_KEYWORDS = [
  "missed",
  "poor",
  "weak",
  "late",
  "absent",
  "absences",
  "delay",
  "delayed",
  "blocker",
  "blockers",
  "failing",
  "regression",
  "regressions",
  "skipped",
  "struggled",
  "unresponsive",
  "incomplete",
];

const POSITIVE_KEYWORDS = [
  "excellent",
  "great",
  "strong",
  "consistent",
  "consistently",
  "reliable",
  "smoothly",
  "cleanly",
  "exceeded",
  "impressive",
  "solid",
];

function countMatches(text: string, keywords: string[]): string[] {
  return keywords.filter((word) => new RegExp(`\\b${word}\\b`, "i").test(text));
}

export async function checkConsistency(
  input: ConsistencyInput,
): Promise<ConsistencyResult> {
  return withMinDelay(
    Promise.resolve().then(() => {
      const avg = (input.outputQuality + input.attendance + input.teamwork) / 3;
      const negativeHits = countMatches(input.comment, NEGATIVE_KEYWORDS);
      const positiveHits = countMatches(input.comment, POSITIVE_KEYWORDS);

      if (avg >= 4 && negativeHits.length > 0) {
        let subject = `Scores average ${avg.toFixed(1)}`;
        if (/communicat|team|handoff|collab/i.test(input.comment)) {
          subject = `Teamwork is ${input.teamwork}`;
        } else if (/absent|late|standup|attendance/i.test(input.comment)) {
          subject = `Attendance is ${input.attendance}`;
        } else if (/deadline|output|bug|regression|delivery/i.test(input.comment)) {
          subject = `Output quality is ${input.outputQuality}`;
        }

        return {
          isConsistent: false,
          message: `${subject}, but the comment highlights concerns (${negativeHits.slice(0, 2).join(", ")}).`,
        };
      }

      if (avg <= 2.5 && positiveHits.length > 0 && negativeHits.length === 0) {
        return {
          isConsistent: false,
          message: `Scores average ${avg.toFixed(1)}, while the comment reads mostly positive without noting what needs work.`,
        };
      }

      return { isConsistent: true, message: null };
    }),
    1200,
  );
}
