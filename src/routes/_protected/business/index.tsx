import { VIEWPORT_PAGE } from "@/components/layout/app-shell";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BusinessSettingsPanel } from "@/features/businesses/components/business-settings-panel";
import { NoBusiness } from "@/features/businesses/components/no-business";
import { OpeningHoursForm } from "@/features/businesses/components/opening-hours-form";
import { businessQueryOptions, useBusiness } from "@/features/businesses/hooks/use-business";
import { businessesQueryOptions, useBusinessId } from "@/features/businesses/hooks/use-businesses";
import {
  type BusinessTab,
  businessSearchSchema,
} from "@/features/businesses/schemas/business-search.schema";
import { CatalogPanel } from "@/features/catalog/components/catalog-panel";
import { catalogQueryOptions } from "@/features/catalog/hooks/use-catalog";
import { CustomersPanel } from "@/features/customers/components/customers-panel";
import { EmployeesPanel } from "@/features/employees/components/employees-panel";
import { employeesQueryOptions } from "@/features/employees/hooks/use-employees";

export const Route = createFileRoute("/_protected/business/")({
  validateSearch: businessSearchSchema,
  loader: async ({ context: { queryClient } }) => {
    const [first] = await queryClient.ensureQueryData(businessesQueryOptions());
    if (!first) return;
    const [business] = await Promise.all([
      queryClient.ensureQueryData(businessQueryOptions(first.id)),
      queryClient.ensureQueryData(catalogQueryOptions(first.id)),
      queryClient.ensureQueryData(employeesQueryOptions(first.id)),
    ]);
    return business;
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.name ?? "Business"} · Slotify` }],
  }),
  component: BusinessPage,
});

function BusinessPage() {
  const businessId = useBusinessId();

  return businessId ? (
    <BusinessTabs id={businessId} />
  ) : (
    <>
      <PageHeader title="Business" description="Les horaires, prestations et collaborateurs." />
      <NoBusiness description="Créez votre business pour configurer ses horaires, prestations et collaborateurs." />
    </>
  );
}

function BusinessTabs({ id }: { id: string }) {
  const { tab = "horaires" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: business } = useBusiness(id);

  return (
    <div className={tab === "horaires" ? VIEWPORT_PAGE : undefined}>
      <PageHeader title={business.name} description={business.description} />
      <Tabs
        value={tab}
        onValueChange={(value: BusinessTab) =>
          navigate({ search: { tab: value }, replace: true, resetScroll: false })
        }
        className="min-h-0 min-w-0 flex-1 gap-4 sm:gap-6"
      >
        <TabsList
          variant="line"
          className="w-full snap-x scroll-px-4 [scrollbar-width:none] justify-start overflow-x-auto overflow-y-hidden overscroll-x-contain border-b pb-[5px] max-md:-mx-4 max-md:w-[calc(100%+2rem)] max-md:mask-r-from-[calc(100%-2.5rem)] max-md:px-4"
        >
          <TabsTrigger value="horaires" className="flex-none snap-start">
            Horaires
          </TabsTrigger>
          <TabsTrigger value="prestations" className="flex-none snap-start">
            Prestations
          </TabsTrigger>
          <TabsTrigger value="equipe" className="flex-none snap-start">
            Collaborateurs
          </TabsTrigger>
          <TabsTrigger value="clients" className="flex-none snap-start">
            Clients
          </TabsTrigger>
          <TabsTrigger value="parametres" className="flex-none snap-start">
            Paramètres
          </TabsTrigger>
        </TabsList>
        <TabsContent value="horaires" className="flex min-h-0 flex-col">
          <OpeningHoursForm business={business} />
        </TabsContent>
        <TabsContent value="prestations">
          <CatalogPanel businessId={business.id} />
        </TabsContent>
        <TabsContent value="equipe">
          <EmployeesPanel business={business} />
        </TabsContent>
        <TabsContent value="clients">
          <CustomersPanel business={business} />
        </TabsContent>
        <TabsContent value="parametres">
          <BusinessSettingsPanel business={business} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
