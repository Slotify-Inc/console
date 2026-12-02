import type { Booking } from "@/features/bookings/types/booking.types";
import type { OpeningHours } from "@/features/businesses/types/business.types";
import type { Employee } from "@/features/employees/types/employee.types";
import {
  type Interval,
  addDays,
  intervalOn,
  startOfWeek,
  toZoned,
  workingIntervals,
} from "@/features/planning/utils/planning.utils";

export const ACTIVITY_DAYS = 28;

export const ALL_CUSTOMERS = { search: "", accounts: false, page: 1 };

export const dashboardRange = (today: string) => {
  const from = addDays(startOfWeek(today), -7);
  return { from, to: addDays(from, ACTIVITY_DAYS - 1) };
};

const total = (intervals: readonly Interval[]) =>
  intervals.reduce((sum, interval) => sum + interval.end - interval.start, 0);

const overlap = (a: readonly Interval[], b: readonly Interval[]) =>
  a.reduce(
    (sum, x) =>
      sum +
      b.reduce(
        (inner, y) => inner + Math.max(0, Math.min(x.end, y.end) - Math.max(x.start, y.start)),
        0,
      ),
    0,
  );

export type DashboardInput = {
  bookings: readonly Booking[];
  employees: readonly Employee[];
  openingHours: OpeningHours;
  timeZone: string;
  today: string;
  prices: ReadonlyMap<string, number>;
};

export const computeDashboard = ({
  bookings,
  employees,
  openingHours,
  timeZone,
  today,
  prices,
}: DashboardInput) => {
  const { from } = dashboardRange(today);
  const weekStart = startOfWeek(today);
  const week = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const lastWeekStart = addDays(weekStart, -7);
  const appointments = bookings
    .filter((booking) => booking.kind === "appointment")
    .map((booking) => ({ booking, start: toZoned(booking.startsAt, timeZone) }))
    .sort((a, b) => a.booking.startsAt.localeCompare(b.booking.startsAt));
  const inWeek = (date: string, start: string) => date >= start && date <= addDays(start, 6);
  const thisWeek = appointments.filter(({ start }) => inWeek(start.date, weekStart));

  const load = employees.map((employee) => {
    let available = 0;
    let booked = 0;
    for (const date of week) {
      const working = workingIntervals(openingHours, employee, date);
      const mine = bookings.filter((booking) => booking.employeeId === employee.id);
      const on = (kind: Booking["kind"]) =>
        mine.flatMap((booking) => {
          const interval = booking.kind === kind ? intervalOn(booking, date, timeZone) : undefined;
          return interval ? [interval] : [];
        });
      available += total(working) - overlap(working, on("block"));
      booked += total(on("appointment"));
    }
    return { employee, available, booked };
  });

  const services = new Map<string, { count: number; revenue: number }>();
  for (const { booking } of appointments) {
    if (!booking.serviceId) continue;
    const entry = services.get(booking.serviceId) ?? { count: 0, revenue: 0 };
    entry.count += 1;
    entry.revenue += prices.get(booking.serviceId) ?? 0;
    services.set(booking.serviceId, entry);
  }

  return {
    today: appointments.filter(({ start }) => start.date === today),
    weekCount: thisWeek.length,
    lastWeekCount: appointments.filter(({ start }) => inWeek(start.date, lastWeekStart)).length,
    weekRevenue: thisWeek.reduce(
      (sum, { booking }) => sum + (booking.serviceId ? (prices.get(booking.serviceId) ?? 0) : 0),
      0,
    ),
    available: load.reduce((sum, entry) => sum + entry.available, 0),
    booked: load.reduce((sum, entry) => sum + entry.booked, 0),
    load,
    activity: Array.from({ length: ACTIVITY_DAYS }, (_, i) => {
      const date = addDays(from, i);
      return { date, count: appointments.filter(({ start }) => start.date === date).length };
    }),
    topServices: [...services.entries()]
      .map(([serviceId, entry]) => ({ serviceId, ...entry }))
      .sort((a, b) => b.count - a.count || b.revenue - a.revenue)
      .slice(0, 5),
  };
};

export type DashboardStats = ReturnType<typeof computeDashboard>;
