import { VIEWPORT_PAGE } from "@/components/layout/app-shell";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/page-header";
import { NoBusiness } from "@/features/businesses/components/no-business";
import { businessQueryOptions } from "@/features/businesses/hooks/use-business";
import { businessesQueryOptions, useBusinessId } from "@/features/businesses/hooks/use-businesses";
import { catalogQueryOptions } from "@/features/catalog/hooks/use-catalog";
import { employeesQueryOptions } from "@/features/employees/hooks/use-employees";
import { PlanningBoard } from "@/features/planning/components/planning-board";
import { planningSearchSchema } from "@/features/planning/schemas/planning-search.schema";
import { isApiError } from "@/lib/api/api-error";

export const Route = createFileRoute("/_protected/planning/")({
  validateSearch: planningSearchSchema,
  loader: async ({ context: { queryClient } }) => {
    const [first] = await queryClient.ensureQueryData(businessesQueryOptions());
    if (!first) return;
    try {
      await Promise.all([
        queryClient.ensureQueryData(businessQueryOptions(first.id)),
        queryClient.ensureQueryData(employeesQueryOptions(first.id)),
        queryClient.ensureQueryData(catalogQueryOptions(first.id)),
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
  const businessId = useBusinessId();

  return (
    <div className={VIEWPORT_PAGE}>
      <PageHeader
        title="Planning"
        description="Les rendez-vous et horaires de vos collaborateurs."
      />
      {businessId ? (
        <PlanningBoard
          businessId={businessId}
          state={search}
          onChange={(next) => navigate({ search: next, replace: true, resetScroll: false })}
        />
      ) : (
        <NoBusiness description="Créez votre business pour organiser le planning de ses collaborateurs." />
      )}
    </div>
  );
}
