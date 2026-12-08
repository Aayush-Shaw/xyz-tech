export class DuplicateReviewError extends Error {
  constructor(message = "A review for this employee and month already exists.") {
    super(message);
    this.name = "DuplicateReviewError";
  }
}
