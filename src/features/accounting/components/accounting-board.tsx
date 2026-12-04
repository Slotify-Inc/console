import { useNavigate } from "@tanstack/react-router";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useState } from "react";
import { StatCard } from "@/components/common/stat-card";
import { Button } from "@/components/ui/button";
import { MonthTable } from "@/features/accounting/components/month-table";
import { PaymentSplit } from "@/features/accounting/components/payment-split";
import { RevenueChart } from "@/features/accounting/components/revenue-chart";
import { RegisterClosure } from "@/features/accounting/components/register-closure";
import { RevenueShares } from "@/features/accounting/components/revenue-shares";
import { UnpaidList } from "@/features/accounting/components/unpaid-list";
import { useAccounting } from "@/features/accounting/hooks/use-accounting";
import type { MonthRevenue } from "@/features/accounting/types/accounting.types";
import {
  BookingDetailsDialog,
  type BookingSummary,
} from "@/features/bookings/components/booking-details-dialog";
import type { Booking } from "@/features/bookings/types/booking.types";
import { useBusiness } from "@/features/businesses/hooks/use-business";
import type { BusinessLite } from "@/features/businesses/types/business.types";
import { useCatalog } from "@/features/catalog/hooks/use-catalog";
import { useEmployees } from "@/features/employees/hooks/use-employees";
import { PlanningBusinessSelect } from "@/features/planning/components/planning-business-select";
import { formatDate, formatTime, todayIn, toZoned } from "@/features/planning/utils/planning.utils";
import { formatPrice } from "@/lib/utils/format";

type AccountingBoardProps = {
  businesses: readonly BusinessLite[];
  businessId: string;
  year: number | undefined;
  onChange: (search: { business?: string; year?: number }) => void;
};

const sum = (months: readonly MonthRevenue[]): MonthRevenue =>
  months.reduce(
    (total, month) => ({
      month: 0,
      revenueCents: total.revenueCents + month.revenueCents,
      cashCents: total.cashCents + month.cashCents,
      cardCents: total.cardCents + month.cardCents,
      checkCents: total.checkCents + month.checkCents,
      paidCount: total.paidCount + month.paidCount,
      appointmentCount: total.appointmentCount + month.appointmentCount,
      previousRevenueCents: total.previousRevenueCents + month.previousRevenueCents,
    }),
    {
      month: 0,
      revenueCents: 0,
      cashCents: 0,
      cardCents: 0,
      checkCents: 0,
      paidCount: 0,
      appointmentCount: 0,
      previousRevenueCents: 0,
    },
  );

export function AccountingBoard({
  businesses,
  businessId,
  year: requestedYear,
  onChange,
}: AccountingBoardProps) {
  const navigate = useNavigate();
  const { data: business } = useBusiness(businessId);
  const { data: members } = useEmployees(businessId);
  const { data: catalog } = useCatalog(businessId);
  const today = todayIn(business.timezone);
  const currentYear = Number(today.slice(0, 4));
  const currentMonth = Number(today.slice(5, 7));
  const year = requestedYear ?? currentYear;
  const { data: accounting } = useAccounting(businessId, year);
  const [selected, setSelected] = useState<BookingSummary>();

  const services = [
    ...catalog.categories.flatMap((category) => category.services),
    ...catalog.uncategorized,
    ...catalog.archived,
  ];
  const member = (id: string) => members.find((item) => item.id === id);
  const memberName = (id: string) => member(id)?.name ?? "Collaborateur supprimé";
  const service = (id: string | null) => services.find((item) => item.id === id);

  const total = sum(accounting.months);
  const comparable =
    year === currentYear
      ? accounting.months
          .filter((month) => month.month <= currentMonth)
          .reduce((cents, month) => cents + month.previousRevenueCents, 0)
      : total.previousRevenueCents;
  const growth =
    comparable > 0 ? Math.round(((total.revenueCents - comparable) / comparable) * 100) : undefined;

  const summarize = (booking: Booking): BookingSummary => {
    const start = toZoned(booking.startsAt, business.timezone);
    const end = toZoned(booking.endsAt, business.timezone);
    return {
      booking,
      title: booking.customerName ?? "Client",
      when: `${formatDate(start.date, { weekday: "long", day: "numeric", month: "long" })} · ${formatTime(start.minutes)} – ${formatTime(end.minutes)}`,
      employeeName: memberName(booking.employeeId),
      serviceName: service(booking.serviceId)?.name,
      servicePriceCents: service(booking.serviceId)?.priceCents,
    };
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {businesses.length > 1 && (
          <PlanningBusinessSelect
            businesses={businesses}
            value={businessId}
            onChange={(id) => onChange({ business: id, year })}
          />
        )}
        <div className="flex items-center rounded-lg border p-0.5">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Année précédente"
            disabled={year <= 2000}
            onClick={() => onChange({ business: businessId, year: year - 1 })}
          >
            <ChevronLeftIcon />
          </Button>
          <span className="px-2 font-mono text-sm font-medium tabular-nums">{year}</span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Année suivante"
            disabled={year >= currentYear}
            onClick={() => onChange({ business: businessId, year: year + 1 })}
          >
            <ChevronRightIcon />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label={`Chiffre d’affaires ${year}`}
          value={formatPrice(total.revenueCents)}
          footer={
            growth === undefined
              ? `Rien d’encaissé en ${year - 1}`
              : `${growth > 0 ? "+" : ""}${growth} % vs ${year - 1}${year === currentYear ? " à date" : ""}`
          }
        />
        <StatCard
          label="Prestations encaissées"
          value={total.paidCount}
          footer={`Sur ${total.appointmentCount} rendez-vous`}
        />
        <StatCard
          label="Panier moyen"
          value={total.paidCount > 0 ? formatPrice(total.revenueCents / total.paidCount) : "—"}
          footer="Par prestation encaissée"
        />
        <StatCard
          label="À encaisser"
          value={accounting.unpaidCount}
          footer="Rendez-vous passés non réglés"
        />
      </div>
      <RegisterClosure
        businessId={businessId}
        businessName={business.name}
        timezone={business.timezone}
      />
      {accounting.unpaid.length > 0 && (
        <UnpaidList
          unpaid={accounting.unpaid}
          unpaidCount={accounting.unpaidCount}
          summarize={summarize}
          onSelect={setSelected}
        />
      )}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueChart months={accounting.months} year={year} />
        </div>
        <PaymentSplit total={total} />
      </div>
      <MonthTable months={accounting.months} total={total} />
      <div className="grid gap-4 lg:grid-cols-2">
        <RevenueShares
          title="Par collaborateur"
          shares={accounting.byEmployee.map((share) => ({
            ...share,
            key: share.employeeId,
            name: memberName(share.employeeId),
            color: member(share.employeeId)?.color,
          }))}
        />
        <RevenueShares
          title="Par prestation"
          shares={accounting.byService.map((share) => ({
            ...share,
            key: share.serviceId ?? "none",
            name: service(share.serviceId)?.name ?? "Prestation supprimée",
          }))}
        />
      </div>
      <BookingDetailsDialog
        businessId={businessId}
        summary={selected}
        onOpenChange={(open) => !open && setSelected(undefined)}
        onEdit={(booking) =>
          navigate({
            to: "/planning",
            search: {
              business: businessId,
              view: "jour",
              date: toZoned(booking.startsAt, business.timezone).date,
            },
          })
        }
      />
    </div>
  );
}
