import { cn } from "cn";
import { useEffect, useRef, useState } from "react";
import type { OpeningHours } from "@/features/businesses/types/business.types";
import type { Employee } from "@/features/employees/types/employee.types";
import { MemberAvatar } from "@/features/planning/components/member-avatar";
import type { PlanningView } from "@/features/planning/schemas/planning-search.schema";
import {
  formatDate,
  formatTime,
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
}: PlanningGridProps) {
  const { from, to } = visibleHours(openingHours);
  const hours = Array.from({ length: to - from }, (_, i) => from + i);
  const height = hours.length * HOUR_HEIGHT;
  const columns = dates.flatMap((date) =>
    employees.map((employee) => ({
      date,
      employee,
      intervals: workingIntervals(openingHours, employee, date),
    })),
  );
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
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !showsToday) return;
    const offset = ((nowMinutesIn(timeZone) - from * 60) / 60) * HOUR_HEIGHT;
    el.scrollTop = offset - el.clientHeight / 3;
  }, [showsToday, timeZone, from]);
  const y = (minutes: number) => ((minutes - from * 60) / 60) * HOUR_HEIGHT;

  return (
    <div
      ref={scrollRef}
      className="min-h-0 flex-1 overflow-auto overscroll-contain rounded-2xl border"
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

      <div className="grid w-full min-w-fit pb-4" style={{ gridTemplateColumns: template }}>
        <div className="sticky left-0 z-20 bg-background" style={{ height }}>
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
              style={{ top: nowTop }}
            >
              {formatTime(now)}
            </span>
          )}
        </div>

        {columns.map(({ date, employee, intervals }, i) => (
          <div
            key={`${date}-${employee.id}`}
            className={cn("relative", separated(i) && "border-l")}
            style={{ height, ...OFF_HOURS }}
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
