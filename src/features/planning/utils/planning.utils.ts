import { toMinutes } from "@/features/businesses/schemas/business.schema";
import type { OpeningHours, TimeRange } from "@/features/businesses/types/business.types";
import type { Employee } from "@/features/employees/types/employee.types";

export type Interval = { start: number; end: number };

const toDate = (date: string) => new Date(`${date}T00:00:00Z`);

export const isValidDate = (date: string) =>
  !Number.isNaN(toDate(date).getTime()) && toDate(date).toISOString().startsWith(date);

export const addDays = (date: string, days: number) => {
  const next = toDate(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
};

export const weekdayIndex = (date: string) => (toDate(date).getUTCDay() + 6) % 7;

export const startOfWeek = (date: string) => addDays(date, -weekdayIndex(date));

export const todayIn = (timeZone: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date());

export const formatDate = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("fr-FR", { ...options, timeZone: "UTC" }).format(toDate(date));

const toIntervals = (ranges: readonly TimeRange[]) =>
  ranges.map((range) => ({ start: toMinutes(range.start), end: toMinutes(range.end) }));

export const workingIntervals = (
  businessHours: OpeningHours,
  employee: Employee,
  date: string,
): Interval[] => {
  const day = weekdayIndex(date);
  const salon = toIntervals(businessHours[day] ?? []);
  if (!employee.openingHours) return salon;
  const own = toIntervals(employee.openingHours[day] ?? []);
  return salon.flatMap((a) =>
    own
      .map((b) => ({ start: Math.max(a.start, b.start), end: Math.min(a.end, b.end) }))
      .filter((interval) => interval.start < interval.end),
  );
};

export const visibleHours = (businessHours: OpeningHours) => {
  const all = businessHours.flatMap(toIntervals);
  if (all.length === 0) return { from: 8, to: 20 };
  return {
    from: Math.floor(Math.min(...all.map((i) => i.start)) / 60),
    to: Math.ceil(Math.max(...all.map((i) => i.end)) / 60),
  };
};

export const formatTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

export const nowMinutesIn = (timeZone: string) =>
  toMinutes(
    new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(new Date()),
  );

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
