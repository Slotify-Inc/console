import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { BusinessLite } from "@/features/businesses/types/business.types";
import type { Employee } from "@/features/employees/types/employee.types";
import { MemberAvatar } from "@/features/planning/components/member-avatar";
import { PlanningBusinessSelect } from "@/features/planning/components/planning-business-select";
import type { PlanningView } from "@/features/planning/schemas/planning-search.schema";

type PlanningToolbarProps = {
  businesses: readonly BusinessLite[];
  businessId: string;
  onBusinessChange: (id: string) => void;
  view: PlanningView;
  onViewChange: ((view: PlanningView) => void) | undefined;
  label: string;
  shortLabel: string;
  isToday: boolean;
  onPrevious: () => void;
  onToday: () => void;
  onNext: () => void;
  employees: readonly Employee[];
  selectedIds: readonly string[];
  onSelectionChange: (ids: readonly string[] | undefined) => void;
  onAdd: () => void;
};

const CHIP =
  "shrink-0 rounded-full aria-pressed:border-transparent aria-pressed:bg-tint aria-pressed:font-medium aria-pressed:hover:bg-tint dark:aria-pressed:border-transparent dark:aria-pressed:bg-tint dark:aria-pressed:hover:bg-tint";

export function PlanningToolbar({
  businesses,
  businessId,
  onBusinessChange,
  view,
  onViewChange,
  label,
  shortLabel,
  isToday,
  onPrevious,
  onToday,
  onNext,
  employees,
  selectedIds,
  onSelectionChange,
  onAdd,
}: PlanningToolbarProps) {
  const allSelected = selectedIds.length === 0;
  const step = view === "jour" ? "Jour" : "Semaine";

  const toggle = (id: string) => {
    const next = selectedIds.includes(id)
      ? selectedIds.filter((other) => other !== id)
      : [...selectedIds, id];
    onSelectionChange(next.length === 0 ? undefined : next);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <div className="flex items-center sm:rounded-lg sm:border sm:p-0.5">
          <Button
            variant="ghost"
            size="icon"
            aria-label={`${step} précédent${view === "semaine" ? "e" : ""}`}
            onClick={onPrevious}
          >
            <ChevronLeftIcon />
          </Button>
          <Button variant="ghost" className="max-sm:hidden" disabled={isToday} onClick={onToday}>
            Aujourd'hui
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`${step} suivant${view === "semaine" ? "e" : ""}`}
            onClick={onNext}
          >
            <ChevronRightIcon />
          </Button>
        </div>

        <h2
          aria-live="polite"
          className="min-w-0 flex-1 truncate font-heading text-xl font-semibold tracking-tight first-letter:uppercase"
        >
          <span className="sm:hidden">{shortLabel}</span>
          <span className="max-sm:hidden">{label}</span>
        </h2>

        {!isToday && (
          <Button variant="outline" size="sm" className="rounded-full sm:hidden" onClick={onToday}>
            Aujourd'hui
          </Button>
        )}

        <div className="flex items-center gap-2 max-sm:contents">
          {onViewChange && (
            <Tabs value={view} onValueChange={onViewChange}>
              <TabsList>
                <TabsTrigger value="jour">Jour</TabsTrigger>
                <TabsTrigger value="semaine">Semaine</TabsTrigger>
              </TabsList>
            </Tabs>
          )}
          {businesses.length > 1 && (
            <div className="max-sm:order-first max-sm:w-full">
              <PlanningBusinessSelect
                businesses={businesses}
                value={businessId}
                onChange={onBusinessChange}
              />
            </div>
          )}
          <Button
            variant="outline"
            className="max-sm:hidden"
            disabled={employees.length === 0}
            onClick={onAdd}
          >
            <PlusIcon data-icon="inline-start" />
            Ajouter
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Ajouter"
            className="rounded-full sm:hidden"
            disabled={employees.length === 0}
            onClick={onAdd}
          >
            <PlusIcon />
          </Button>
        </div>
      </div>

      {employees.length > 1 && (
        <div
          role="group"
          aria-label="Collaborateurs affichés"
          className="-mx-4 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-2 overflow-x-auto overscroll-x-contain px-4 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          <Button
            variant="outline"
            size="sm"
            aria-pressed={allSelected}
            className={`${CHIP} snap-start`}
            onClick={() => onSelectionChange(undefined)}
          >
            Tous<span className="max-sm:hidden"> les collaborateurs</span>
          </Button>
          {employees.map((employee) => (
            <Button
              key={employee.id}
              variant="outline"
              size="sm"
              aria-pressed={selectedIds.includes(employee.id)}
              className={`${CHIP} snap-start pl-0.5`}
              onClick={() => toggle(employee.id)}
            >
              <MemberAvatar employee={employee} className="size-6 text-[0.6rem]" />
              {employee.name}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
