import { cn } from "cn";
import { PAYMENT_METHODS } from "@/features/bookings/components/booking-details-dialog";
import type { MonthRevenue } from "@/features/accounting/types/accounting.types";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { formatPrice } from "@/lib/utils/format";

export const METHODS = [
  { key: "cardCents", label: PAYMENT_METHODS.card, tone: "bg-sky-500" },
  { key: "cashCents", label: PAYMENT_METHODS.cash, tone: "bg-emerald-500" },
  { key: "checkCents", label: PAYMENT_METHODS.check, tone: "bg-amber-500" },
] as const;

export function PaymentSplit({ total }: { total: MonthRevenue }) {
  const percent = (cents: number) =>
    total.revenueCents > 0 ? Math.round((cents / total.revenueCents) * 100) : 0;
  return (
    <DashboardCard title="Moyens de paiement">
      <div className="flex flex-col gap-4">
        <div className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-muted">
          {METHODS.map((method) => (
            <div
              key={method.key}
              className={cn("h-full", method.tone)}
              style={{ width: `${percent(total[method.key])}%` }}
            />
          ))}
        </div>
        <dl className="flex flex-col gap-2 text-sm">
          {METHODS.map((method) => (
            <div key={method.key} className="flex items-baseline justify-between gap-2">
              <dt className="flex items-center gap-2">
                <span className={cn("size-2 rounded-full", method.tone)} />
                {method.label}
              </dt>
              <dd className="font-mono text-muted-foreground tabular-nums">
                {formatPrice(total[method.key])} · {percent(total[method.key])} %
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </DashboardCard>
  );
}
