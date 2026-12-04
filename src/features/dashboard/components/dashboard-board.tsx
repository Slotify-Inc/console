import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { SettingsIcon } from "lucide-react";
import { StatCard } from "@/components/common/stat-card";
import { buttonVariants } from "@/components/ui/button";
import { bookingsQueryOptions } from "@/features/bookings/hooks/use-bookings";
import { useBusiness } from "@/features/businesses/hooks/use-business";
import type { BusinessLite } from "@/features/businesses/types/business.types";
import { useCatalog } from "@/features/catalog/hooks/use-catalog";
import { customersQueryOptions } from "@/features/customers/hooks/use-customers";
import { ActivityChart } from "@/features/dashboard/components/activity-chart";
import { TeamLoad } from "@/features/dashboard/components/team-load";
import { TodayAgenda } from "@/features/dashboard/components/today-agenda";
import { TopServices } from "@/features/dashboard/components/top-services";
import {
  ALL_CUSTOMERS,
  computeDashboard,
  dashboardRange,
} from "@/features/dashboard/utils/dashboard.utils";
import { useEmployees } from "@/features/employees/hooks/use-employees";
import { PlanningBusinessSelect } from "@/features/planning/components/planning-business-select";
import { formatTime, nowMinutesIn, todayIn } from "@/features/planning/utils/planning.utils";
import { formatDuration, formatPrice } from "@/lib/utils/format";

type DashboardBoardProps = {
  businesses: readonly BusinessLite[];
  businessId: string;
  onBusinessChange: (id: string) => void;
};

export function DashboardBoard({ businesses, businessId, onBusinessChange }: DashboardBoardProps) {
  const { data: business } = useBusiness(businessId);
  const { data: members } = useEmployees(businessId);
  const { data: catalog } = useCatalog(businessId);
  const today = todayIn(business.timezone);
  const { from, to } = dashboardRange(today);
  const { data: bookings } = useSuspenseQuery(bookingsQueryOptions(businessId, from, to));
  const { data: customers } = useSuspenseQuery(customersQueryOptions(businessId, ALL_CUSTOMERS));

  const services = [
    ...catalog.categories.flatMap((category) => category.services),
    ...catalog.uncategorized,
    ...catalog.archived,
  ];
  const serviceNames = new Map(services.map((service) => [service.id, service.name]));
  const active = members.filter((member) => member.active && !member.archived);
  const now = nowMinutesIn(business.timezone);
  const stats = computeDashboard({
    bookings,
    employees: active,
    openingHours: business.openingHours,
    timeZone: business.timezone,
    today,
    prices: new Map(services.map((service) => [service.id, service.priceCents])),
  });
  const next = stats.today.find(({ start }) => start.minutes >= now);
  const delta = stats.weekCount - stats.lastWeekCount;
  const occupancy = stats.available > 0 ? Math.round((stats.booked / stats.available) * 100) : 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {businesses.length > 1 && (
          <PlanningBusinessSelect
            businesses={businesses}
            value={businessId}
            onChange={onBusinessChange}
          />
        )}
        <Link
          to="/businesses/$id"
          params={{ id: businessId }}
          className={buttonVariants({ variant: "outline" })}
        >
          <SettingsIcon data-icon="inline-start" />
          Gérer {businesses.length > 1 ? "" : business.name}
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Rendez-vous aujourd’hui"
          value={stats.today.length}
          footer={
            next
              ? `Prochain à ${formatTime(next.start.minutes)}${next.booking.customerName ? `, ${next.booking.customerName}` : ""}`
              : "Plus rien de prévu aujourd’hui"
          }
        />
        <StatCard
          label="Rendez-vous cette semaine"
          value={stats.weekCount}
          footer={
            delta === 0
              ? "Autant que la semaine dernière"
              : `${delta > 0 ? "+" : "−"}${Math.abs(delta)} par rapport à la semaine dernière`
          }
        />
        <StatCard
          label="Chiffre estimé de la semaine"
          value={formatPrice(stats.weekRevenue)}
          footer="Au prix actuel des prestations"
        />
        <StatCard
          label="Taux d’occupation"
          value={`${occupancy} %`}
          footer={`${formatDuration(stats.booked)} réservées sur ${formatDuration(stats.available)} · ${customers.total} client${customers.total > 1 ? "s" : ""}`}
        />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="grid lg:col-span-2">
          <TodayAgenda
            businessId={businessId}
            appointments={stats.today}
            employees={new Map(members.map((member) => [member.id, member]))}
            serviceNames={serviceNames}
            timeZone={business.timezone}
            now={now}
          />
        </div>
        <TeamLoad load={stats.load} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="grid lg:col-span-2">
          <ActivityChart activity={stats.activity} today={today} />
        </div>
        <TopServices services={stats.topServices} serviceNames={serviceNames} />
      </div>
    </div>
  );
}
