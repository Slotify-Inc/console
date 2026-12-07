import { createFileRoute, notFound } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/page-header";
import { bookingsQueryOptions } from "@/features/bookings/hooks/use-bookings";
import { NoBusiness } from "@/features/businesses/components/no-business";
import { businessQueryOptions } from "@/features/businesses/hooks/use-business";
import { businessesQueryOptions, useBusinessId } from "@/features/businesses/hooks/use-businesses";
import { catalogQueryOptions } from "@/features/catalog/hooks/use-catalog";
import { customersQueryOptions } from "@/features/customers/hooks/use-customers";
import { DashboardBoard } from "@/features/dashboard/components/dashboard-board";
import { ALL_CUSTOMERS, dashboardRange } from "@/features/dashboard/utils/dashboard.utils";
import { employeesQueryOptions } from "@/features/employees/hooks/use-employees";
import { todayIn } from "@/features/planning/utils/planning.utils";
import { isApiError } from "@/lib/api/api-error";

export const Route = createFileRoute("/_protected/")({
  loader: async ({ context: { queryClient } }) => {
    const [first] = await queryClient.ensureQueryData(businessesQueryOptions());
    if (!first) return;
    const id = first.id;
    try {
      const [business] = await Promise.all([
        queryClient.ensureQueryData(businessQueryOptions(id)),
        queryClient.ensureQueryData(employeesQueryOptions(id)),
        queryClient.ensureQueryData(catalogQueryOptions(id)),
        queryClient.ensureQueryData(customersQueryOptions(id, ALL_CUSTOMERS)),
      ]);
      const { from, to } = dashboardRange(todayIn(business.timezone));
      await queryClient.ensureQueryData(bookingsQueryOptions(id, from, to));
    } catch (error) {
      if (isApiError(error, 404) || isApiError(error, 400)) throw notFound();
      throw error;
    }
  },
  head: () => ({ meta: [{ title: "Tableau de bord · Slotify" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { user } = Route.useRouteContext();
  const businessId = useBusinessId();

  return (
    <>
      <PageHeader
        title={`Bonjour, ${user.firstName}`}
        description="L’activité de votre business."
      />
      {businessId ? (
        <DashboardBoard businessId={businessId} />
      ) : (
        <NoBusiness description="Créez votre business pour suivre son activité ici." />
      )}
    </>
  );
}
