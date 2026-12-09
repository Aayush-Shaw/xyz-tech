import { seedReviews } from "@/data/seedReviews";
import { DuplicateReviewError } from "@/lib/data/errors";
import type { NewReview, Review } from "@/types";

const STORAGE_KEY = "xyz-people-mock-reviews-v2";

let cachedReviews: Review[] | null = null;

function isReviewArray(value: unknown): value is Review[] {
  if (!Array.isArray(value)) {
    return false;
  }
  return value.every(
    (item) =>
      typeof item === "object" &&
      item !== null &&
      "id" in item &&
      "employeeId" in item &&
      "reviewMonth" in item,
  );
}

function writeStorage(reviews: Review[]): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
  } catch {
    // Ignore storage quota or private browsing errors so the in-memory store still works.
  }
}

function loadStore(): Review[] {
  if (cachedReviews !== null) {
    return cachedReviews;
  }

  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw !== null) {
        const parsed: unknown = JSON.parse(raw);
        if (isReviewArray(parsed) && parsed.length > 0) {
          cachedReviews = parsed;
          return cachedReviews;
        }
      }
    } catch {
      // Fall back to fresh seed data if stored JSON is unreadable.
    }
  }

  cachedReviews = seedReviews();
  writeStorage(cachedReviews);
  return cachedReviews;
}

export function getStoredReviews(): Review[] {
  return [...loadStore()];
}

export function addStoredReview(input: NewReview): Review {
  const current = loadStore();

  const isDuplicate = current.some(
    (review) =>
      review.employeeId === input.employeeId &&
      review.reviewMonth === input.reviewMonth,
  );

  if (isDuplicate) {
    throw new DuplicateReviewError();
  }

  const nextId = current.reduce((maxId, review) => Math.max(maxId, review.id), 0) + 1;
  const created: Review = {
    ...input,
    id: nextId,
    createdAt: new Date().toISOString(),
  };

  cachedReviews = [...current, created];
  writeStorage(cachedReviews);
  return created;
}
