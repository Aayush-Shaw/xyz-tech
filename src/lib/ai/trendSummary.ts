import { withMinDelay } from "@/lib/delay";
import { formatMonth } from "@/lib/months";
import { averageScore } from "@/lib/scores";
import type { Review } from "@/types";

type DimensionStat = {
  label: string;
  delta: number;
  latest: number;
};

export async function summarizeTrend(
  employeeName: string,
  reviews: Review[],
): Promise<string> {
  return withMinDelay(
    Promise.resolve().then(() => {
      const firstName = employeeName.split(" ")[0] ?? employeeName;
      const recent = reviews.slice(0, 3);
      const latest = recent[0];
      const oldest = recent[recent.length - 1];

      if (!latest || !oldest || recent.length < 2) {
        return "A summary appears after your second review.";
      }

      const dims: DimensionStat[] = [
        {
          label: "output quality",
          delta: latest.outputQuality - oldest.outputQuality,
          latest: latest.outputQuality,
        },
        {
          label: "attendance",
          delta: latest.attendance - oldest.attendance,
          latest: latest.attendance,
        },
        {
          label: "teamwork",
          delta: latest.teamwork - oldest.teamwork,
          latest: latest.teamwork,
        },
      ];

      const improved = dims.filter((d) => d.delta > 0).map((d) => d.label);
      const firstDropped = dims.find((d) => d.delta < 0);
      const [firstDim] = dims;
      if (!firstDim) {
        return "A summary appears after your second review.";
      }
      const lowest = dims.reduce((min, d) => (d.latest < min.latest ? d : min), firstDim);
      const latestAvg = averageScore(latest).toFixed(1);
      const startMonth = formatMonth(oldest.reviewMonth);
      const endMonth = formatMonth(latest.reviewMonth);

      const sentenceOne =
        improved.length > 0
          ? `From ${startMonth} to ${endMonth}, ${firstName} improved in ${improved.join(" and ")}, reaching ${latestAvg} overall.`
          : `From ${startMonth} to ${endMonth}, ${firstName} held steady at ${latestAvg} overall.`;

      const sentenceTwo = firstDropped
        ? `${firstDropped.label.charAt(0).toUpperCase()}${firstDropped.label.slice(1)} slipped over this period and is the main area to watch.`
        : lowest.latest >= 4
          ? "All three dimensions are at 4 or higher with no recent drops."
          : `Scores stayed level without major dips across the last ${recent.length} reviews.`;

      const sentenceThree =
        lowest.latest >= 4
          ? `Next month, aim to sustain ${lowest.label} while building on current momentum.`
          : `Next month, focus on raising ${lowest.label} from ${lowest.latest} with clearer weekly check-ins.`;

      return `${sentenceOne} ${sentenceTwo} ${sentenceThree}`;
    }),
    1300,
  );
}
