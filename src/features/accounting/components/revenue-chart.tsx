import { cn } from "cn";
import { METHODS } from "@/features/accounting/components/payment-split";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import type { MonthRevenue } from "@/features/accounting/types/accounting.types";
import { formatPrice } from "@/lib/utils/format";

export const monthName = (month: number, format: "narrow" | "short" | "long") =>
  new Intl.DateTimeFormat("fr-FR", { month: format, timeZone: "UTC" }).format(
    Date.UTC(2000, month - 1, 1),
  );

const axisPrice = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  notation: "compact",
  maximumFractionDigits: 1,
});

type RevenueChartProps = {
  months: readonly MonthRevenue[];
  year: number;
};

export function RevenueChart({ months, year }: RevenueChartProps) {
  const peak = Math.max(
    0,
    ...months.flatMap((month) => [month.revenueCents, month.previousRevenueCents]),
  );
  const max = Math.max(1, peak);
  const height = (cents: number) => (cents > 0 ? `max(2px, ${(cents / max) * 100}%)` : 0);
  return (
    <DashboardCard
      title="Chiffre d’affaires par mois"
      description="Encaissé, par mois de la prestation"
    >
      <div className="flex flex-col gap-4">
        <div className="flex gap-2 sm:gap-3">
          <div className="flex h-44 flex-col justify-between pb-6 text-right font-mono text-xs text-muted-foreground tabular-nums">
            <span className="-translate-y-1/2">{axisPrice.format(peak / 100)}</span>
            <span className="translate-y-1/2">0</span>
          </div>
          <ol className="flex h-44 flex-1 items-end gap-1 sm:gap-2">
            {months.map((month) => {
              const label = `${monthName(month.month, "long")} : ${formatPrice(month.revenueCents)}, dont ${METHODS.map((method) => `${method.label.toLowerCase()} ${formatPrice(month[method.key])}`).join(", ")} (${year - 1} : ${formatPrice(month.previousRevenueCents)})`;
              return (
                <li
                  key={month.month}
                  title={label}
                  aria-label={label}
                  className="group flex h-full flex-1 flex-col items-center gap-2"
                >
                  <div className="flex w-full flex-1 items-end justify-center gap-px rounded-sm group-hover:bg-muted sm:gap-0.5">
                    <div
                      className="w-full max-w-4 rounded-t-sm bg-muted-foreground/35"
                      style={{ height: height(month.previousRevenueCents) }}
                    />
                    <div
                      className="flex w-full max-w-4 flex-col-reverse overflow-hidden rounded-t-sm"
                      style={{ height: height(month.revenueCents) }}
                    >
                      {METHODS.map((method) => (
                        <div
                          key={method.key}
                          className={method.tone}
                          style={{ flexGrow: month[method.key] }}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="h-4 text-[0.65rem] text-muted-foreground">
                    <span className="sm:hidden">{monthName(month.month, "narrow")}</span>
                    <span className="max-sm:hidden">
                      {monthName(month.month, "short").replace(".", "")}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {METHODS.map((method) => (
            <span key={method.key} className="flex items-center gap-1.5">
              <span className={cn("size-2 rounded-full", method.tone)} />
              {method.label}
            </span>
          ))}
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-muted-foreground/35" />
            {year - 1}
          </span>
        </div>
      </div>
    </DashboardCard>
  );
}
