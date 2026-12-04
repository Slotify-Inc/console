import { cn } from "cn";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import type { DashboardStats } from "@/features/dashboard/utils/dashboard.utils";
import { formatDate, weekdayIndex } from "@/features/planning/utils/planning.utils";

type ActivityChartProps = {
  activity: DashboardStats["activity"];
  today: string;
};

export function ActivityChart({ activity, today }: ActivityChartProps) {
  const max = Math.max(1, ...activity.map((day) => day.count));
  return (
    <DashboardCard
      title="Rendez-vous par jour"
      description="Semaine dernière, cette semaine et les deux suivantes"
    >
      <div className="flex gap-3">
        <div className="flex h-40 flex-col justify-between pb-6 text-right font-mono text-xs text-muted-foreground tabular-nums">
          <span className="-translate-y-1/2">{max}</span>
          <span className="translate-y-1/2">0</span>
        </div>
        <ol className="flex h-40 flex-1 items-end gap-0.5 sm:gap-1">
          {activity.map(({ date, count }) => {
            const label = `${formatDate(date, { weekday: "long", day: "numeric", month: "long" })} : ${count} rendez-vous`;
            return (
              <li
                key={date}
                title={label}
                aria-label={label}
                className="group flex h-full flex-1 flex-col items-center gap-2"
              >
                <div className="flex w-full flex-1 items-end rounded-sm group-hover:bg-muted">
                  <div
                    className={cn(
                      "w-full rounded-t-sm",
                      date < today && "bg-muted-foreground/40",
                      date === today && "bg-foreground",
                      date > today && "bg-foreground/70",
                    )}
                    style={{ height: count > 0 ? `max(2px, ${(count / max) * 100}%)` : 0 }}
                  />
                </div>
                <span
                  className={cn(
                    "h-4 font-mono text-[0.65rem] text-muted-foreground tabular-nums",
                    date === today && "font-semibold text-foreground",
                  )}
                >
                  {date === today
                    ? "Auj."
                    : weekdayIndex(date) === 0
                      ? formatDate(date, { day: "numeric", month: "numeric" })
                      : ""}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </DashboardCard>
  );
}
