import { createFileRoute, notFound } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { bookingsQueryOptions } from "@/features/bookings/hooks/use-bookings";
import { BusinessFormDialog } from "@/features/businesses/components/business-form-dialog";
import { businessQueryOptions } from "@/features/businesses/hooks/use-business";
import { businessesQueryOptions, useBusinesses } from "@/features/businesses/hooks/use-businesses";
import { catalogQueryOptions } from "@/features/catalog/hooks/use-catalog";
import { customersQueryOptions } from "@/features/customers/hooks/use-customers";
import { DashboardBoard } from "@/features/dashboard/components/dashboard-board";
import { dashboardSearchSchema } from "@/features/dashboard/schemas/dashboard-search.schema";
import { ALL_CUSTOMERS, dashboardRange } from "@/features/dashboard/utils/dashboard.utils";
import { employeesQueryOptions } from "@/features/employees/hooks/use-employees";
import { todayIn } from "@/features/planning/utils/planning.utils";
import { isApiError } from "@/lib/api/api-error";

export const Route = createFileRoute("/_protected/")({
  validateSearch: dashboardSearchSchema,
  loaderDeps: ({ search }) => ({ business: search.business }),
  loader: async ({ context: { queryClient }, deps }) => {
    const businesses = await queryClient.ensureQueryData(businessesQueryOptions());
    const id = deps.business ?? businesses[0]?.id;
    if (!id) return;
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
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: businesses } = useBusinesses();
  const businessId = search.business ?? businesses[0]?.id;

  return (
    <>
      <PageHeader title={`Bonjour, ${user.firstName}`} description="L’activité de vos business." />
      {businessId ? (
        <DashboardBoard
          businesses={businesses}
          businessId={businessId}
          onBusinessChange={(business) =>
            navigate({ search: { business }, replace: true, resetScroll: false })
          }
        />
      ) : (
        <EmptyState
          title="Aucun business"
          description="Créez un business pour suivre son activité ici."
          action={
            <BusinessFormDialog
              trigger={
                <Button>
                  <PlusIcon data-icon="inline-start" />
                  Nouveau business
                </Button>
              }
            />
          }
        />
      )}
    </>
  );
}
