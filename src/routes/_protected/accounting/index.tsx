import { createFileRoute, notFound } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/page-header";
import { AccountingBoard } from "@/features/accounting/components/accounting-board";
import { accountingQueryOptions } from "@/features/accounting/hooks/use-accounting";
import { closuresQueryOptions } from "@/features/accounting/hooks/use-closures";
import { accountingSearchSchema } from "@/features/accounting/schemas/accounting.schema";
import { NoBusiness } from "@/features/businesses/components/no-business";
import { businessQueryOptions } from "@/features/businesses/hooks/use-business";
import { businessesQueryOptions, useBusinessId } from "@/features/businesses/hooks/use-businesses";
import { catalogQueryOptions } from "@/features/catalog/hooks/use-catalog";
import { employeesQueryOptions } from "@/features/employees/hooks/use-employees";
import { todayIn } from "@/features/planning/utils/planning.utils";
import { isApiError } from "@/lib/api/api-error";

export const Route = createFileRoute("/_protected/accounting/")({
  validateSearch: accountingSearchSchema,
  loaderDeps: ({ search }) => ({ year: search.year }),
  loader: async ({ context: { queryClient }, deps }) => {
    const [first] = await queryClient.ensureQueryData(businessesQueryOptions());
    if (!first) return;
    const id = first.id;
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
  const businessId = useBusinessId();

  return (
    <>
      <PageHeader
        title="Comptabilité"
        description="Les encaissements de l’année, mois par mois, et les clôtures de caisse."
      />
      {businessId ? (
        <AccountingBoard
          businessId={businessId}
          year={search.year}
          onChange={(next) => navigate({ search: next, replace: true, resetScroll: false })}
        />
      ) : (
        <NoBusiness description="Créez votre business pour suivre sa comptabilité ici." />
      )}
    </>
  );
}
