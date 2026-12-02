import { cn } from "cn";
import type { Employee } from "@/features/employees/types/employee.types";
import { initials } from "@/features/planning/utils/planning.utils";

export function MemberAvatar({ employee, className }: { employee: Employee; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full text-[0.7rem] font-semibold",
        className,
      )}
      style={{
        color: employee.color,
        backgroundColor: `color-mix(in oklab, ${employee.color} 16%, transparent)`,
      }}
    >
      {initials(employee.name)}
    </span>
  );
}
