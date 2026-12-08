function toMonthKey(year: number, monthIndex: number): string {
  const date = new Date(year, monthIndex, 1);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}-01`;
}

export function currentMonth(now: Date = new Date()): string {
  return toMonthKey(now.getFullYear(), now.getMonth());
}

export function lastTwelveMonths(now: Date = new Date()): string[] {
  const year = now.getFullYear();
  const monthIndex = now.getMonth();
  const months: string[] = [];

  for (let i = 0; i < 12; i += 1) {
    months.push(toMonthKey(year, monthIndex - i));
  }

  return months;
}

const monthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
});

export function formatMonth(month: string): string {
  const [yearPart, monthPart] = month.split("-");
  if (!yearPart || !monthPart) {
    return month;
  }

  const year = Number(yearPart);
  const monthNumber = Number(monthPart);

  if (!Number.isInteger(year) || !Number.isInteger(monthNumber) || monthNumber < 1 || monthNumber > 12) {
    return month;
  }

  // Construct from local year and month so UTC midnight never shifts to the prior month.
  return monthFormatter.format(new Date(year, monthNumber - 1, 1));
}
