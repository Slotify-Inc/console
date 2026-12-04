import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { formatPrice } from "@/lib/utils/format";

type RevenueSharesProps = {
  title: string;
  shares: readonly {
    key: string;
    name: string;
    color?: string;
    revenueCents: number;
    paidCount: number;
  }[];
};

export function RevenueShares({ title, shares }: RevenueSharesProps) {
  const total = shares.reduce((sum, share) => sum + share.revenueCents, 0);
  return (
    <DashboardCard title={title}>
      {shares.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Aucun encaissement.</p>
      ) : (
        <ol className="flex flex-col gap-4">
          {shares.map((share) => {
            const percent = total > 0 ? Math.round((share.revenueCents / total) * 100) : 0;
            return (
              <li key={share.key} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="flex min-w-0 items-center gap-2 font-medium">
                    {share.color && (
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: share.color }}
                      />
                    )}
                    <span className="truncate">{share.name}</span>
                  </span>
                  <span className="shrink-0 font-mono text-muted-foreground tabular-nums">
                    {share.paidCount} · {formatPrice(share.revenueCents)} · {percent} %
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-foreground"
                    style={{ width: `${percent}%`, backgroundColor: share.color }}
                  />
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </DashboardCard>
  );
}
