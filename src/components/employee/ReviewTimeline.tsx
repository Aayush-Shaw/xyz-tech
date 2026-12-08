import { TimelineItem } from "@/components/employee/TimelineItem";
import type { Review } from "@/types";

type Props = {
  reviews: Review[];
};

export function ReviewTimeline({ reviews }: Props) {
  return (
    <ol className="space-y-4">
      {reviews.map((review, index) => (
        <TimelineItem
          key={review.id}
          review={review}
          isLatest={index === 0}
          isLast={index === reviews.length - 1}
        />
      ))}
    </ol>
  );
}
