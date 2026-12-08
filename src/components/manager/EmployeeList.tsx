"use client";

import { CheckCircle2, Users } from "lucide-react";

import { EmployeeRow } from "@/components/manager/EmployeeRow";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Review, User } from "@/types";

type Props = {
  employees: User[];
  reviewsByEmployeeId: Map<number, Review>;
  showPendingOnly: boolean;
  onSelectEmployee: (employee: User) => void;
  onResetFilter: () => void;
};

export function EmployeeList({
  employees,
  reviewsByEmployeeId,
  showPendingOnly,
  onSelectEmployee,
  onResetFilter,
}: Props) {
  if (employees.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No employees found"
        description="Employees will appear here once they are added to the team."
      />
    );
  }

  const visibleEmployees = showPendingOnly
    ? employees.filter((employee) => !reviewsByEmployeeId.has(employee.id))
    : employees;

  if (visibleEmployees.length === 0) {
    return (
      <EmptyState
        icon={CheckCircle2}
        title="All caught up"
        description="Every employee has been reviewed for this month."
        action={
          <Button variant="secondary" onClick={onResetFilter}>
            Show all employees
          </Button>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-3 animate-fade-in">
      {visibleEmployees.map((employee) => (
        <EmployeeRow
          key={employee.id}
          employee={employee}
          review={reviewsByEmployeeId.get(employee.id) ?? null}
          onSelect={onSelectEmployee}
        />
      ))}
    </div>
  );
}
