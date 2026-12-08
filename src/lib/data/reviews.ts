import { withMinDelay } from "@/lib/delay";
import { addStoredReview, getStoredReviews } from "@/lib/data/mockStore";
import type { NewReview, Review } from "@/types";

function compareNewestFirst(a: Review, b: Review): number {
  const monthOrder = b.reviewMonth.localeCompare(a.reviewMonth);
  if (monthOrder !== 0) {
    return monthOrder;
  }
  return b.createdAt.localeCompare(a.createdAt);
}

export async function getAllReviews(): Promise<Review[]> {
  return withMinDelay(
    Promise.resolve().then(() => getStoredReviews().sort(compareNewestFirst)),
  );
}

export async function getReviewsForEmployee(employeeId: number): Promise<Review[]> {
  return withMinDelay(
    Promise.resolve().then(() =>
      getStoredReviews()
        .filter((review) => review.employeeId === employeeId)
        .sort(compareNewestFirst),
    ),
  );
}

export async function getReviewsForMonth(month: string): Promise<Review[]> {
  return withMinDelay(
    Promise.resolve().then(() =>
      getStoredReviews().filter((review) => review.reviewMonth === month),
    ),
  );
}

export async function createReview(input: NewReview): Promise<Review> {
  return withMinDelay(
    Promise.resolve().then(() => addStoredReview(input)),
  );
}
