import { VIEWPORT_PAGE } from "@/components/layout/app-shell";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { businessQueryOptions } from "@/features/businesses/hooks/use-business";
import { businessesQueryOptions, useBusinesses } from "@/features/businesses/hooks/use-businesses";
import { catalogQueryOptions } from "@/features/catalog/hooks/use-catalog";
import { employeesQueryOptions } from "@/features/employees/hooks/use-employees";
import { PlanningBoard } from "@/features/planning/components/planning-board";
import { planningSearchSchema } from "@/features/planning/schemas/planning-search.schema";
import { isApiError } from "@/lib/api/api-error";

export const Route = createFileRoute("/_protected/planning/")({
  validateSearch: planningSearchSchema,
  loaderDeps: ({ search }) => ({ business: search.business }),
  loader: async ({ context, deps }) => {
    const businesses = await context.queryClient.ensureQueryData(businessesQueryOptions());
    const id = deps.business ?? businesses[0]?.id;
    if (!id) return;
    try {
      await Promise.all([
        context.queryClient.ensureQueryData(businessQueryOptions(id)),
        context.queryClient.ensureQueryData(employeesQueryOptions(id)),
        context.queryClient.ensureQueryData(catalogQueryOptions(id)),
      ]);
    } catch (error) {
      if (isApiError(error, 404) || isApiError(error, 400)) throw notFound();
      throw error;
    }
  },
  head: () => ({ meta: [{ title: "Planning · Slotify" }] }),
  component: PlanningPage,
});

function PlanningPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: businesses } = useBusinesses();
  const businessId = search.business ?? businesses[0]?.id;

  return (
    <div className={VIEWPORT_PAGE}>
      <PageHeader
        title="Planning"
        description="Les rendez-vous et horaires de vos collaborateurs."
      />
      {businessId ? (
        <PlanningBoard
          businesses={businesses}
          businessId={businessId}
          state={search}
          onChange={(next) => navigate({ search: next, replace: true, resetScroll: false })}
        />
      ) : (
        <EmptyState
          title="Aucun business"
          description="Créez un business pour organiser le planning de ses collaborateurs."
        />
      )}
    </div>
  );
}
