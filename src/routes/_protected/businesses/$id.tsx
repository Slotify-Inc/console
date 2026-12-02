import { VIEWPORT_PAGE } from "@/components/layout/app-shell";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ChevronLeftIcon } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BusinessSettingsPanel } from "@/features/businesses/components/business-settings-panel";
import { OpeningHoursForm } from "@/features/businesses/components/opening-hours-form";
import { CatalogPanel } from "@/features/catalog/components/catalog-panel";
import { catalogQueryOptions } from "@/features/catalog/hooks/use-catalog";
import { CustomersPanel } from "@/features/customers/components/customers-panel";
import { EmployeesPanel } from "@/features/employees/components/employees-panel";
import { employeesQueryOptions } from "@/features/employees/hooks/use-employees";
import { businessQueryOptions, useBusiness } from "@/features/businesses/hooks/use-business";
import {
  type BusinessTab,
  businessSearchSchema,
} from "@/features/businesses/schemas/business-search.schema";
import { isApiError } from "@/lib/api/api-error";

export const Route = createFileRoute("/_protected/businesses/$id")({
  validateSearch: businessSearchSchema,
  loader: async ({ context, params }) => {
    try {
      const [business] = await Promise.all([
        context.queryClient.ensureQueryData(businessQueryOptions(params.id)),
        context.queryClient.ensureQueryData(catalogQueryOptions(params.id)),
        context.queryClient.ensureQueryData(employeesQueryOptions(params.id)),
      ]);
      return business;
    } catch (error) {
      if (isApiError(error, 404) || isApiError(error, 400)) throw notFound();
      throw error;
    }
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.name ?? "Business"} · Slotify` }],
  }),
  component: BusinessPage,
});

function BusinessPage() {
  const { id } = Route.useParams();
  const { tab = "horaires" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: business } = useBusiness(id);

  return (
    <div className={tab === "horaires" ? VIEWPORT_PAGE : undefined}>
      <Link
        to="/businesses"
        className={buttonVariants({
          variant: "ghost",
          size: "sm",
          className: "-ml-2 mb-3 self-start",
        })}
      >
        <ChevronLeftIcon data-icon="inline-start" />
        Business
      </Link>
      <PageHeader title={business.name} description={business.description} />
      <Tabs
        value={tab}
        onValueChange={(value: BusinessTab) =>
          navigate({ search: { tab: value }, replace: true, resetScroll: false })
        }
        className="min-h-0 flex-1 gap-6"
      >
        <TabsList variant="line" className="w-full justify-start border-b pb-1">
          <TabsTrigger value="horaires" className="flex-none">
            Horaires
          </TabsTrigger>
          <TabsTrigger value="prestations" className="flex-none">
            Prestations
          </TabsTrigger>
          <TabsTrigger value="equipe" className="flex-none">
            Collaborateurs
          </TabsTrigger>
          <TabsTrigger value="clients" className="flex-none">
            Clients
          </TabsTrigger>
          <TabsTrigger value="parametres" className="flex-none">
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
