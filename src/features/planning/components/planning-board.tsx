import { useEffect, useState } from "react";
import { EmptyState } from "@/components/common/empty-state";
import { BookingDialog } from "@/features/bookings/components/booking-dialog";
import {
  BookingDetailsDialog,
  type BookingSummary,
} from "@/features/bookings/components/booking-details-dialog";
import { useBookings } from "@/features/bookings/hooks/use-bookings";
import type { Booking, BookingDraft } from "@/features/bookings/types/booking.types";
import { useBusiness } from "@/features/businesses/hooks/use-business";
import type { BusinessLite } from "@/features/businesses/types/business.types";
import { useCatalog } from "@/features/catalog/hooks/use-catalog";
import { useIsMobile } from "@/hooks/use-mobile";
import { useEmployees } from "@/features/employees/hooks/use-employees";
import { PlanningGrid } from "@/features/planning/components/planning-grid";
import { PlanningToolbar } from "@/features/planning/components/planning-toolbar";
import type { PlanningView } from "@/features/planning/schemas/planning-search.schema";
import {
  addDays,
  formatDate,
  formatTime,
  isValidDate,
  nowMinutesIn,
  startOfWeek,
  todayIn,
  toZoned,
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
  const { data: catalog } = useCatalog(businessId);
  const [draft, setDraft] = useState<BookingDraft>();
  const [selected, setSelected] = useState<BookingSummary>();

  const isMobile = useIsMobile();
  const view = isMobile ? "jour" : (state.view ?? "jour");
  const today = todayIn(business.timezone);
  const date = state.date && isValidDate(state.date) ? state.date : today;
  const active = members.filter((member) => member.active && !member.archived);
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
  const { data: bookings = [] } = useBookings(businessId, dates[0]!, dates.at(-1)!);
  const services = [
    ...catalog.categories.flatMap((category) => category.services),
    ...catalog.uncategorized,
  ];
  const known = [...services, ...catalog.archived];
  const serviceNames = new Map(known.map((service) => [service.id, service.name]));
  const span = (booking: Booking) => {
    const start = toZoned(booking.startsAt, business.timezone);
    const end = toZoned(booking.endsAt, business.timezone);
    const wholeDay = start.minutes === 0 && end.minutes === 0 && end.date > start.date;
    return { start, end, wholeDay, lastDay: addDays(end.date, -1) };
  };
  const toDraft = (booking: Booking): BookingDraft => {
    const { start, end, wholeDay, lastDay } = span(booking);
    return {
      booking,
      employeeId: booking.employeeId,
      date: start.date,
      time: formatTime(start.minutes),
      ...(booking.kind === "block" &&
        (wholeDay ? { endDate: lastDay } : { endTime: formatTime(end.minutes) })),
    };
  };
  const summarize = (booking: Booking): BookingSummary => {
    const { start, end, wholeDay, lastDay } = span(booking);
    const day = formatDate(start.date, { weekday: "long", day: "numeric", month: "long" });
    return {
      booking,
      title:
        booking.kind === "appointment"
          ? (booking.customerName ?? "Client")
          : booking.note || (wholeDay ? "Journée bloquée" : "Pause"),
      when: !wholeDay
        ? `${day} · ${formatTime(start.minutes)} – ${formatTime(end.minutes)}`
        : lastDay === start.date
          ? `${day} · toute la journée`
          : `du ${day} au ${formatDate(lastDay, { weekday: "long", day: "numeric", month: "long" })}`,
      employeeName:
        members.find((member) => member.id === booking.employeeId)?.name ??
        "Collaborateur supprimé",
      serviceName: booking.serviceId ? serviceNames.get(booking.serviceId) : undefined,
      servicePriceCents: known.find((service) => service.id === booking.serviceId)?.priceCents,
    };
  };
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
        onAdd={() =>
          setDraft({
            employeeId: shown.length === 1 ? shown[0]!.id : "",
            date,
            time: formatTime(
              Math.min(Math.ceil(nowMinutesIn(business.timezone) / 15) * 15, 23 * 60 + 45),
            ),
          })
        }
      />
      {shown.length === 0 ? (
        <EmptyState
          title="Aucun collaborateur actif"
          description="Ajoutez des collaborateurs dans l'onglet Collaborateurs du business pour voir leur planning."
        />
      ) : (
        <PlanningGrid
          openingHours={business.openingHours}
          timeZone={business.timezone}
          employees={shown}
          dates={dates}
          today={today}
          view={view}
          bookings={bookings}
          serviceNames={serviceNames}
          onSlotClick={setDraft}
          onBookingClick={(booking) => setSelected(summarize(booking))}
        />
      )}
      <BookingDialog
        businessId={businessId}
        employees={active}
        categories={catalog.categories}
        services={services}
        archivedServices={catalog.archived}
        draft={draft}
        onOpenChange={(open) => !open && setDraft(undefined)}
      />
      <BookingDetailsDialog
        businessId={businessId}
        summary={selected}
        onOpenChange={(open) => !open && setSelected(undefined)}
        onEdit={(booking) => {
          setSelected(undefined);
          setDraft(toDraft(booking));
        }}
      />
    </div>
  );
}
