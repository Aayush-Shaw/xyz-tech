"use client";

import { Select } from "@/components/ui/Select";
import { formatMonth } from "@/lib/months";

type Props = {
  value: string;
  months: string[];
  onChange: (month: string) => void;
};

export function MonthPicker({ value, months, onChange }: Props) {
  return (
    <div className="w-full md:w-52">
      <Select
        label="Review month"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {months.map((month) => (
          <option key={month} value={month} className="bg-surface text-fg">
            {formatMonth(month)}
          </option>
        ))}
      </Select>
    </div>
  );
}
