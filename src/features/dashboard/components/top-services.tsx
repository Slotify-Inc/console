import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import type { DashboardStats } from "@/features/dashboard/utils/dashboard.utils";
import { formatPrice } from "@/lib/utils/format";

type TopServicesProps = {
  services: DashboardStats["topServices"];
  serviceNames: ReadonlyMap<string, string>;
};

export function TopServices({ services, serviceNames }: TopServicesProps) {
  const max = Math.max(1, ...services.map((service) => service.count));
  return (
    <DashboardCard title="Prestations phares" description="Sur les 4 semaines affichées">
      {services.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Aucune réservation.</p>
      ) : (
        <ol className="flex flex-col gap-4">
          {services.map((service) => (
            <li key={service.serviceId} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="truncate font-medium">
                  {serviceNames.get(service.serviceId) ?? "Prestation supprimée"}
                </span>
                <span className="shrink-0 font-mono text-muted-foreground tabular-nums">
                  {service.count} · {formatPrice(service.revenue)}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-foreground"
                  style={{ width: `${(service.count / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </DashboardCard>
  );
}
