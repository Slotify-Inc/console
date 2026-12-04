import { BadgeCheckIcon } from "lucide-react";
import { cn } from "cn";
import { useEffect, useRef, useState } from "react";
import type { Booking, BookingDraft } from "@/features/bookings/types/booking.types";
import type { OpeningHours } from "@/features/businesses/types/business.types";
import type { Employee } from "@/features/employees/types/employee.types";
import { MemberAvatar } from "@/features/planning/components/member-avatar";
import type { PlanningView } from "@/features/planning/schemas/planning-search.schema";
import {
  formatDate,
  formatTime,
  intervalOn,
  nowMinutesIn,
  visibleHours,
  weekdayIndex,
  workingIntervals,
} from "@/features/planning/utils/planning.utils";

const HOUR_HEIGHT = 56;

const OFF_HOURS = {
  backgroundColor: "color-mix(in oklab, var(--foreground) 6%, var(--background))",
  backgroundImage:
    "repeating-linear-gradient(135deg, color-mix(in oklab, var(--foreground) 10%, transparent) 0 1px, transparent 1px 7px)",
};

type PlanningGridProps = {
  openingHours: OpeningHours;
  timeZone: string;
  employees: readonly Employee[];
  dates: readonly string[];
  today: string;
  view: PlanningView;
  bookings: readonly Booking[];
  serviceNames: ReadonlyMap<string, string>;
  onSlotClick: (draft: BookingDraft) => void;
  onBookingClick: (booking: Booking) => void;
};

const BLOCK = {
  backgroundColor: "color-mix(in oklab, var(--foreground) 8%, var(--background))",
  backgroundImage:
    "repeating-linear-gradient(135deg, color-mix(in oklab, var(--foreground) 14%, transparent) 0 1px, transparent 1px 6px)",
};

function useNow(timeZone: string) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((tick) => tick + 1), 30_000);
    return () => clearInterval(id);
  }, []);
  return nowMinutesIn(timeZone);
}

export function PlanningGrid({
  openingHours,
  timeZone,
  employees,
  dates,
  today,
  view,
  bookings,
  serviceNames,
  onSlotClick,
  onBookingClick,
}: PlanningGridProps) {
  const rawColumns = dates.flatMap((date) =>
    employees.map((employee) => ({
      date,
      employee,
      intervals: workingIntervals(openingHours, employee, date),
      found: bookings.flatMap((booking) => {
        if (booking.employeeId !== employee.id) return [];
        const interval = intervalOn(booking, date, timeZone);
        return interval ? [{ booking, interval }] : [];
      }),
    })),
  );
  const { from, to } = visibleHours(
    openingHours,
    employees,
    rawColumns.flatMap((column) =>
      column.found.flatMap(({ booking, interval }) =>
        booking.kind === "appointment" ? [interval] : [],
      ),
    ),
  );
  const hours = Array.from({ length: to - from }, (_, i) => from + i);
  const height = hours.length * HOUR_HEIGHT;
  const columns = rawColumns.map(({ found, ...column }) => ({
    ...column,
    items: found.flatMap(({ booking, interval }) => {
      const start = Math.max(interval.start, from * 60);
      const end = Math.min(interval.end, to * 60);
      return start < end ? [{ booking, interval, start, end }] : [];
    }),
  }));
  const compact = view === "semaine" && employees.length > 1;
  const minWidth = view === "jour" ? "10rem" : compact ? "2.75rem" : "6rem";
  const template = `3.5rem repeat(${columns.length}, minmax(${minWidth}, 1fr))`;
  const separated = (i: number) => view === "jour" || i % employees.length === 0;
  const now = useNow(timeZone);
  const nowTop =
    dates.includes(today) && now >= from * 60 && now <= to * 60
      ? ((now - from * 60) / 60) * HOUR_HEIGHT
      : undefined;
  const scrollRef = useRef<HTMLDivElement>(null);
  const showsToday = dates.includes(today);
  const starts = columns.flatMap(({ intervals }) => intervals.map(({ start }) => start));
  const workStart = starts.length > 0 ? Math.min(...starts) : undefined;
  const scrollKey = `${dates.join()}|${employees.map(({ id }) => id).join()}`;
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const nowMinutes = nowMinutesIn(timeZone);
    const target =
      showsToday && (workStart === undefined || nowMinutes >= workStart)
        ? nowMinutes - (el.clientHeight / 3 / HOUR_HEIGHT) * 60
        : workStart !== undefined
          ? workStart - 30
          : undefined;
    if (target !== undefined) el.scrollTop = ((target - from * 60) / 60) * HOUR_HEIGHT;
  }, [scrollKey, showsToday, timeZone, from, workStart]);
  const y = (minutes: number) => ((minutes - from * 60) / 60) * HOUR_HEIGHT;

  return (
    <div
      ref={scrollRef}
      className="flex min-h-0 flex-1 flex-col overflow-auto overscroll-contain rounded-2xl border"
    >
      <div className="sticky top-0 z-30 w-full min-w-fit border-b bg-background/85 backdrop-blur-xl backdrop-saturate-150">
        {view === "semaine" && (
          <div className="grid" style={{ gridTemplateColumns: template }}>
            <div className="sticky left-0 z-10 bg-background" />
            {dates.map((date) => {
              const closed = (openingHours[weekdayIndex(date)] ?? []).length === 0;
              const isToday = date === today;
              return (
                <div
                  key={date}
                  style={{ gridColumn: `span ${employees.length}` }}
                  className={cn(
                    "flex items-center justify-center gap-1.5 border-l px-1 pt-2.5",
                    compact ? "pb-1" : "pb-2.5",
                    closed && "text-muted-foreground",
                  )}
                >
                  <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    {formatDate(date, { weekday: "short" }).replace(".", "")}
                  </span>
                  <span
                    className={cn(
                      "flex size-7 items-center justify-center rounded-full font-mono text-sm font-medium tabular-nums",
                      isToday && "bg-foreground text-background",
                    )}
                  >
                    {formatDate(date, { day: "numeric" })}
                  </span>
                  {closed && <span className="sr-only">Fermé</span>}
                </div>
              );
            })}
          </div>
        )}

        {(view === "jour" || employees.length > 1) && (
          <div className="grid" style={{ gridTemplateColumns: template }}>
            <div className="sticky left-0 z-10 bg-background" />
            {columns.map(({ date, employee, intervals }, i) => {
              const range =
                intervals.length === 0
                  ? "Repos"
                  : `${formatTime(intervals[0]!.start)} – ${formatTime(intervals.at(-1)!.end)}`;
              return (
                <div
                  key={`${date}-${employee.id}`}
                  title={`${employee.name} · ${range}`}
                  className={cn(
                    "flex min-w-0 items-center gap-2",
                    separated(i) && "border-l",
                    compact ? "justify-center px-0.5 pb-2" : "px-3 py-2.5",
                  )}
                >
                  <MemberAvatar
                    employee={employee}
                    className={cn(
                      compact && "size-6 text-[0.6rem]",
                      intervals.length === 0 && "opacity-50",
                    )}
                  />
                  <span className={cn("flex min-w-0 flex-col", compact && "sr-only")}>
                    <span className="truncate text-sm leading-tight font-medium">
                      {employee.name}
                    </span>
                    <span className="truncate font-mono text-[0.7rem] leading-tight text-muted-foreground tabular-nums">
                      {range}
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid w-full min-w-fit flex-1" style={{ gridTemplateColumns: template }}>
        <div className="sticky left-0 z-20 bg-background" style={{ minHeight: height }}>
          {[...hours, to].map((hour) => (
            <span
              key={hour}
              className={cn(
                "absolute right-2 font-mono text-[0.7rem] text-muted-foreground tabular-nums",
                hour === from
                  ? "translate-y-0.5"
                  : hour === to
                    ? "-translate-y-full"
                    : "-translate-y-1/2",
                nowTop !== undefined && Math.abs(y(hour * 60) - nowTop) < 12 && "invisible",
              )}
              style={{ top: (hour - from) * HOUR_HEIGHT }}
            >
              {`${String(hour).padStart(2, "0")}:00`}
            </span>
          ))}
          {nowTop !== undefined && (
            <span
              className="absolute right-1 -translate-y-1/2 rounded-full bg-primary px-1.5 py-px font-mono text-[0.65rem] font-medium text-primary-foreground tabular-nums"
              style={{ top: Math.max(nowTop, 9) }}
            >
              {formatTime(now)}
            </span>
          )}
        </div>

        {columns.map(({ date, employee, intervals, items }, i) => (
          <div
            key={`${date}-${employee.id}`}
            className={cn("relative", separated(i) && "border-l")}
            style={{ minHeight: height, ...OFF_HOURS }}
          >
            {intervals.map((interval) => (
              <div
                key={interval.start}
                className="absolute inset-x-0 bg-background"
                style={{ top: y(interval.start), height: y(interval.end) - y(interval.start) }}
              />
            ))}
            {hours.map((hour) => (
              <div
                key={hour}
                aria-hidden
                className="pointer-events-none absolute inset-x-0"
                style={{ top: (hour - from) * HOUR_HEIGHT, height: HOUR_HEIGHT }}
              >
                {hour > from && <div className="border-t border-border/80" />}
                {!compact && (
                  <div
                    className="absolute inset-x-0 border-t border-dashed border-border/50"
                    style={{ top: HOUR_HEIGHT / 2 }}
                  />
                )}
              </div>
            ))}
            <button
              type="button"
              tabIndex={-1}
              aria-hidden
              className="absolute inset-0 cursor-cell"
              onClick={(event) => {
                const offset = event.clientY - event.currentTarget.getBoundingClientRect().top;
                const minutes = from * 60 + Math.floor((offset / HOUR_HEIGHT) * 4) * 15;
                onSlotClick({
                  employeeId: employee.id,
                  date,
                  time: formatTime(Math.min(minutes, 23 * 60 + 45)),
                });
              }}
            />
            {items.map(({ booking, interval, start, end }) => {
              const isAppointment = booking.kind === "appointment";
              const allDay = interval.end - interval.start >= 24 * 60;
              const title = isAppointment
                ? (booking.customerName ?? "Client")
                : booking.note || (allDay ? "Journée bloquée" : "Pause");
              const service = booking.serviceId ? serviceNames.get(booking.serviceId) : undefined;
              const range = allDay
                ? "Toute la journée"
                : `${formatTime(interval.start)} – ${formatTime(interval.end % (24 * 60))}`;
              const short = y(end) - y(start) < 36;
              const roomy = y(end) - y(start) >= 52;
              return (
                <button
                  key={booking.id}
                  type="button"
                  title={[title, service, range, booking.payment && "Encaissé"]
                    .filter(Boolean)
                    .join(" · ")}
                  className={cn(
                    "absolute inset-x-0.5 z-[5] flex min-h-3 flex-col overflow-hidden rounded-md border text-left text-xs leading-tight outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    short
                      ? "flex-row items-center gap-1.5 px-1.5"
                      : compact
                        ? "px-1 py-0.5"
                        : "px-1.5 py-1",
                    !isAppointment && "text-muted-foreground",
                  )}
                  style={{
                    top: y(start) + 1,
                    height: y(end) - y(start) - 2,
                    ...(isAppointment
                      ? {
                          borderColor: `color-mix(in oklab, ${employee.color} 45%, transparent)`,
                          backgroundColor: `color-mix(in oklab, ${employee.color} 14%, var(--background))`,
                        }
                      : BLOCK),
                  }}
                  onClick={(event) => {
                    event.stopPropagation();
                    onBookingClick(booking);
                  }}
                >
                  <span className="flex min-w-0 shrink-0 items-center gap-1 font-medium">
                    <span className="truncate">{title}</span>
                    {booking.payment && (
                      <BadgeCheckIcon
                        aria-label="Encaissé"
                        className="size-3 shrink-0 opacity-70"
                      />
                    )}
                  </span>
                  {!allDay && !(compact && short) && (
                    <span className="shrink-0 truncate font-mono text-[0.65rem] tabular-nums opacity-80">
                      {range}
                    </span>
                  )}
                  {service && roomy && !compact && (
                    <span className="shrink-0 truncate text-[0.7rem] opacity-80">{service}</span>
                  )}
                </button>
              );
            })}
            {date === today && nowTop !== undefined && (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 z-10 h-0.5 -translate-y-1/2 bg-primary"
                style={{ top: nowTop }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
