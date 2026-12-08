import type { Review } from "@/types";

export function averageScore(review: Review): number {
  const mean = (review.outputQuality + review.attendance + review.teamwork) / 3;
  return Math.round(mean * 10) / 10;
}

export function scoreTone(score: number): "danger" | "warn" | "brand" {
  if (score < 3) {
    return "danger";
  }
  if (score < 4) {
    return "warn";
  }
  return "brand";
}
