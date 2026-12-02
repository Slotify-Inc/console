import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import type { Employee } from "@/features/employees/types/employee.types";
import { cn } from "@/lib/utils/cn";

type EmployeeRowProps = {
  employee: Employee;
  serviceCount: number;
  handle: ReactNode;
  onEdit: () => void;
};

export function EmployeeRow({ employee, serviceCount, handle, onEdit }: EmployeeRowProps) {
  return (
    <div className="flex items-center gap-1 py-1 pr-2 pl-1 sm:pl-4">
      {handle}
      <button
        type="button"
        onClick={onEdit}
        aria-label={`Modifier ${employee.name}${employee.active ? "" : ", inactif"}`}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-2 py-2 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 active:bg-muted"
      >
        <span
          className={cn("size-3 shrink-0 rounded-full", !employee.active && "opacity-40")}
          style={{ backgroundColor: employee.color }}
        />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex min-w-0 items-center gap-2">
            <span className={cn("truncate text-sm", !employee.active && "text-muted-foreground")}>
              {employee.name}
            </span>
            {!employee.active && <Badge variant="outline">Inactif</Badge>}
          </span>
          <span className="truncate text-xs text-muted-foreground">
            <span className="font-mono tabular-nums">{serviceCount}</span>{" "}
            {serviceCount > 1 ? "prestations" : "prestation"}
            {" · "}
            {employee.openingHours ? "Horaires perso" : "Horaires du salon"}
          </span>
        </span>
      </button>
    </div>
  );
}
