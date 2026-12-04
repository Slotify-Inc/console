import { createFileRoute, notFound } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { AccountingBoard } from "@/features/accounting/components/accounting-board";
import { accountingQueryOptions } from "@/features/accounting/hooks/use-accounting";
import { closuresQueryOptions } from "@/features/accounting/hooks/use-closures";
import { accountingSearchSchema } from "@/features/accounting/schemas/accounting.schema";
import { BusinessFormDialog } from "@/features/businesses/components/business-form-dialog";
import { businessQueryOptions } from "@/features/businesses/hooks/use-business";
import { businessesQueryOptions, useBusinesses } from "@/features/businesses/hooks/use-businesses";
import { catalogQueryOptions } from "@/features/catalog/hooks/use-catalog";
import { employeesQueryOptions } from "@/features/employees/hooks/use-employees";
import { todayIn } from "@/features/planning/utils/planning.utils";
import { isApiError } from "@/lib/api/api-error";

export const Route = createFileRoute("/_protected/accounting/")({
  validateSearch: accountingSearchSchema,
  loaderDeps: ({ search }) => ({ business: search.business, year: search.year }),
  loader: async ({ context: { queryClient }, deps }) => {
    const businesses = await queryClient.ensureQueryData(businessesQueryOptions());
    const id = deps.business ?? businesses[0]?.id;
    if (!id) return;
    try {
      const [business] = await Promise.all([
        queryClient.ensureQueryData(businessQueryOptions(id)),
        queryClient.ensureQueryData(employeesQueryOptions(id)),
        queryClient.ensureQueryData(catalogQueryOptions(id)),
        queryClient.ensureQueryData(closuresQueryOptions(id)),
      ]);
      const year = deps.year ?? Number(todayIn(business.timezone).slice(0, 4));
      await queryClient.ensureQueryData(accountingQueryOptions(id, year));
    } catch (error) {
      if (isApiError(error, 404) || isApiError(error, 400)) throw notFound();
      throw error;
    }
  },
  head: () => ({ meta: [{ title: "Comptabilité · Slotify" }] }),
  component: AccountingPage,
});

function AccountingPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: businesses } = useBusinesses();
  const businessId = search.business ?? businesses[0]?.id;

  return (
    <>
      <PageHeader
        title="Comptabilité"
        description="Les encaissements de l’année, mois par mois, et les clôtures de caisse."
      />
      {businessId ? (
        <AccountingBoard
          businesses={businesses}
          businessId={businessId}
          year={search.year}
          onChange={(next) => navigate({ search: next, replace: true, resetScroll: false })}
        />
      ) : (
        <EmptyState
          title="Aucun business"
          description="Créez un business pour suivre sa comptabilité ici."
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
