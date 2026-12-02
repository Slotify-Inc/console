import { Link } from "@tanstack/react-router";
import { ArrowRightIcon } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import type { Employee } from "@/features/employees/types/employee.types";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import type { DashboardStats } from "@/features/dashboard/utils/dashboard.utils";
import { MemberAvatar } from "@/features/planning/components/member-avatar";
import { formatTime, toZoned } from "@/features/planning/utils/planning.utils";

type TodayAgendaProps = {
  businessId: string;
  appointments: DashboardStats["today"];
  employees: ReadonlyMap<string, Employee>;
  serviceNames: ReadonlyMap<string, string>;
  timeZone: string;
  now: number;
};

export function TodayAgenda({
  businessId,
  appointments,
  employees,
  serviceNames,
  timeZone,
  now,
}: TodayAgendaProps) {
  return (
    <DashboardCard
      title="Aujourd’hui"
      description={
        appointments.length === 0 ? "Aucun rendez-vous" : `${appointments.length} rendez-vous`
      }
      action={
        <Link
          to="/planning"
          search={{ business: businessId }}
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          Planning
          <ArrowRightIcon data-icon="inline-end" />
        </Link>
      }
    >
      {appointments.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Journée libre pour l’instant.
        </p>
      ) : (
        <ul className="-my-2 divide-y">
          {appointments.map(({ booking, start }) => {
            const employee = employees.get(booking.employeeId);
            const end = toZoned(booking.endsAt, timeZone);
            const past = end.date === start.date && end.minutes <= now;
            return (
              <li
                key={booking.id}
                className={cn("flex items-center gap-3 py-2.5", past && "opacity-50")}
              >
                <span className="shrink-0 font-mono text-sm whitespace-nowrap tabular-nums">
                  {formatTime(start.minutes)}
                  <span className="text-muted-foreground">
                    {" "}
                    – {end.date === start.date ? formatTime(end.minutes) : "…"}
                  </span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{booking.customerName ?? "Client"}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {(booking.serviceId && serviceNames.get(booking.serviceId)) ?? "Prestation"}
                  </p>
                </div>
                {employee && (
                  <span className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
                    <span className="hidden truncate sm:inline">{employee.name}</span>
                    <MemberAvatar employee={employee} />
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </DashboardCard>
  );
}
