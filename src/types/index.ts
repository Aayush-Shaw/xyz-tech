export type Role = "manager" | "employee";

export type Score = 1 | 2 | 3 | 4 | 5;

export type User = {
  id: number;
  name: string;
  username: string;
  password: string;
  role: Role;
};

export type Review = {
  id: number;
  employeeId: number;
  managerId: number;
  reviewMonth: string; // "YYYY-MM-01"
  outputQuality: Score;
  attendance: Score;
  teamwork: Score;
  comment: string;
  createdAt: string; // ISO timestamp
};

export type NewReview = Omit<Review, "id" | "createdAt">;
