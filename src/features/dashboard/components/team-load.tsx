import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import type { DashboardStats } from "@/features/dashboard/utils/dashboard.utils";
import { MemberAvatar } from "@/features/planning/components/member-avatar";
import { formatDuration } from "@/lib/utils/format";

export function TeamLoad({ load }: { load: DashboardStats["load"] }) {
  return (
    <DashboardCard
      title="Charge de l’équipe"
      description="Temps réservé sur le temps travaillé, cette semaine"
    >
      {load.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Aucun collaborateur actif.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {load.map(({ employee, available, booked }) => {
            const ratio = available > 0 ? Math.min(1, booked / available) : 0;
            return (
              <li
                key={employee.id}
                className="flex items-center gap-3"
                title={`${employee.name} : ${formatDuration(booked)} réservées sur ${formatDuration(available)}`}
              >
                <MemberAvatar employee={employee} />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="truncate font-medium">{employee.name}</span>
                    <span className="shrink-0 font-mono text-muted-foreground tabular-nums">
                      {available > 0 ? `${Math.round(ratio * 100)} %` : "—"}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${ratio * 100}%`, backgroundColor: employee.color }}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardCard>
  );
}
