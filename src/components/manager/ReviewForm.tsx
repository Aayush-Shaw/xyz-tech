"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { ScoreSelector } from "@/components/ui/ScoreSelector";
import { Textarea } from "@/components/ui/Textarea";
import { DuplicateReviewError } from "@/lib/data/errors";
import { createReview } from "@/lib/data/reviews";
import type { Score, User } from "@/types";

type Props = {
  employee: User;
  month: string;
  managerId: number;
  onCancel: () => void;
  onSaved: (employeeName: string) => void;
};

type FieldErrors = {
  outputQuality?: string;
  attendance?: string;
  teamwork?: string;
  comment?: string;
};

export function ReviewForm({
  employee,
  month,
  managerId,
  onCancel,
  onSaved,
}: Props) {
  const [outputQuality, setOutputQuality] = useState<Score | null>(null);
  const [attendance, setAttendance] = useState<Score | null>(null);
  const [teamwork, setTeamwork] = useState<Score | null>(null);
  const [comment, setComment] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedComment = comment.trim();
    const errors: FieldErrors = {};

    if (outputQuality === null) {
      errors.outputQuality = "Select a score from 1 to 5.";
    }
    if (attendance === null) {
      errors.attendance = "Select a score from 1 to 5.";
    }
    if (teamwork === null) {
      errors.teamwork = "Select a score from 1 to 5.";
    }
    if (trimmedComment.length < 10) {
      errors.comment = "Write at least 10 characters.";
    } else if (trimmedComment.length > 500) {
      errors.comment = "Keep comment within 500 characters.";
    }

    if (
      errors.outputQuality ||
      errors.attendance ||
      errors.teamwork ||
      errors.comment ||
      outputQuality === null ||
      attendance === null ||
      teamwork === null
    ) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitError(null);
    setIsSaving(true);

    try {
      await createReview({
        employeeId: employee.id,
        managerId,
        reviewMonth: month,
        outputQuality,
        attendance,
        teamwork,
        comment: trimmedComment,
      });
      onSaved(employee.name);
    } catch (err: unknown) {
      if (err instanceof DuplicateReviewError) {
        setSubmitError(
          "A review for this employee and month already exists. Close and reload to view it.",
        );
      } else {
        setSubmitError("Couldn't save review. Try again.");
      }
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <ScoreSelector
        label="Output quality"
        value={outputQuality}
        disabled={isSaving}
        error={fieldErrors.outputQuality}
        onChange={(score) => {
          setOutputQuality(score);
          setFieldErrors((prev) => ({ ...prev, outputQuality: undefined }));
        }}
      />

      <ScoreSelector
        label="Attendance"
        value={attendance}
        disabled={isSaving}
        error={fieldErrors.attendance}
        onChange={(score) => {
          setAttendance(score);
          setFieldErrors((prev) => ({ ...prev, attendance: undefined }));
        }}
      />

      <ScoreSelector
        label="Teamwork"
        value={teamwork}
        disabled={isSaving}
        error={fieldErrors.teamwork}
        onChange={(score) => {
          setTeamwork(score);
          setFieldErrors((prev) => ({ ...prev, teamwork: undefined }));
        }}
      />

      <Textarea
        label="Comment"
        labelRight={
          <span className="text-xs tabular-nums text-muted">
            {comment.length} / 500
          </span>
        }
        placeholder="Specific feedback on output, habits, and next month's focus"
        maxLength={500}
        disabled={isSaving}
        value={comment}
        error={fieldErrors.comment}
        onChange={(event) => {
          setComment(event.target.value);
          if (fieldErrors.comment) {
            setFieldErrors((prev) => ({ ...prev, comment: undefined }));
          }
        }}
      />

      {submitError ? (
        <p
          role="alert"
          className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger"
        >
          {submitError}
        </p>
      ) : null}

      <div className="grid grid-cols-2 gap-2 pt-1 md:flex md:justify-end">
        <Button
          variant="secondary"
          disabled={isSaving}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button type="submit" isLoading={isSaving}>
          Save review
        </Button>
      </div>
    </form>
  );
}
