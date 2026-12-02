import { useEffect } from "react";
import { EmptyState } from "@/components/common/empty-state";
import { useBusiness } from "@/features/businesses/hooks/use-business";
import type { BusinessLite } from "@/features/businesses/types/business.types";
import { useIsMobile } from "@/hooks/use-mobile";
import { useEmployees } from "@/features/employees/hooks/use-employees";
import { PlanningGrid } from "@/features/planning/components/planning-grid";
import { PlanningToolbar } from "@/features/planning/components/planning-toolbar";
import type { PlanningView } from "@/features/planning/schemas/planning-search.schema";
import {
  addDays,
  formatDate,
  isValidDate,
  startOfWeek,
  todayIn,
} from "@/features/planning/utils/planning.utils";

export type PlanningState = {
  business?: string;
  view?: PlanningView;
  date?: string;
  employees?: readonly string[];
};

type PlanningBoardProps = {
  businesses: readonly BusinessLite[];
  businessId: string;
  state: PlanningState;
  onChange: (next: PlanningState) => void;
};

export function PlanningBoard({ businesses, businessId, state, onChange }: PlanningBoardProps) {
  const { data: business } = useBusiness(businessId);
  const { data: members } = useEmployees(businessId);

  const isMobile = useIsMobile();
  const view = isMobile ? "jour" : (state.view ?? "jour");
  const today = todayIn(business.timezone);
  const date = state.date && isValidDate(state.date) ? state.date : today;
  const active = members.filter((member) => member.active);
  const filtered = active.filter((member) => state.employees?.includes(member.id));
  const shown = filtered.length > 0 ? filtered : active;

  const weekStart = startOfWeek(date);
  const dates =
    view === "jour" ? [date] : Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const label =
    view === "jour"
      ? formatDate(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })
      : `${formatDate(weekStart, { day: "numeric", month: "short" })} – ${formatDate(addDays(weekStart, 6), { day: "numeric", month: "short", year: "numeric" })}`;
  const shortLabel =
    view === "jour"
      ? formatDate(date, { weekday: "short", day: "numeric", month: "short" })
      : `${formatDate(weekStart, { day: "numeric" })} – ${formatDate(addDays(weekStart, 6), { day: "numeric", month: "short" })}`;
  const isToday = dates.includes(today);
  const step = view === "jour" ? 1 : 7;
  const go = (next: string) => onChange({ ...state, date: next === today ? undefined : next });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
      if (
        event.target instanceof HTMLElement &&
        event.target.closest(
          "input, textarea, select, [role=listbox], [role=menu], [role=tablist], [contenteditable]",
        )
      )
        return;
      if (event.key === "ArrowLeft") go(addDays(date, -step));
      else if (event.key === "ArrowRight") go(addDays(date, step));
      else if (event.key.toLowerCase() === "t") go(today);
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <PlanningToolbar
        businesses={businesses}
        businessId={businessId}
        onBusinessChange={(id) => onChange({ business: id, view: state.view, date: state.date })}
        view={view}
        onViewChange={
          isMobile
            ? undefined
            : (next) => onChange({ ...state, view: next === "jour" ? undefined : next })
        }
        label={label}
        shortLabel={shortLabel}
        isToday={isToday}
        onPrevious={() => go(addDays(date, -step))}
        onToday={() => go(today)}
        onNext={() => go(addDays(date, step))}
        employees={active}
        selectedIds={filtered.length > 0 ? filtered.map((member) => member.id) : []}
        onSelectionChange={(ids) => onChange({ ...state, employees: ids })}
      />
      {shown.length === 0 ? (
        <EmptyState
          title="Aucun membre actif"
          description="Ajoutez des membres dans l'onglet Équipe du business pour voir leur planning."
        />
      ) : (
        <PlanningGrid
          openingHours={business.openingHours}
          timeZone={business.timezone}
          employees={shown}
          dates={dates}
          today={today}
          view={view}
        />
      )}
    </div>
  );
}
