"use client";

import { ReviewDetails } from "@/components/manager/ReviewDetails";
import { ReviewForm } from "@/components/manager/ReviewForm";
import { Dialog } from "@/components/ui/Dialog";
import { formatMonth } from "@/lib/months";
import type { Review, User } from "@/types";

type Props = {
  employee: User | null;
  review: Review | null;
  month: string;
  managerId: number;
  onOpenChange: (open: boolean) => void;
  onSaved: (employeeName: string) => void;
};

export function ReviewDialog({
  employee,
  review,
  month,
  managerId,
  onOpenChange,
  onSaved,
}: Props) {
  const title = employee ? `Review ${employee.name}` : "";
  const description = formatMonth(month);

  return (
    <Dialog
      open={employee !== null}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
    >
      {employee ? (
        review ? (
          <ReviewDetails
            review={review}
            onClose={() => onOpenChange(false)}
          />
        ) : (
          <ReviewForm
            key={`${employee.id}-${month}`}
            employee={employee}
            month={month}
            managerId={managerId}
            onCancel={() => onOpenChange(false)}
            onSaved={onSaved}
          />
        )
      ) : null}
    </Dialog>
  );
}
