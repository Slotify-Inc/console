import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ChevronLeftIcon } from "lucide-react";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BusinessSettingsPanel } from "@/features/businesses/components/business-settings-panel";
import { OpeningHoursForm } from "@/features/businesses/components/opening-hours-form";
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
      return await context.queryClient.ensureQueryData(businessQueryOptions(params.id));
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
    <>
      <Link
        to="/businesses"
        className={buttonVariants({ variant: "ghost", size: "sm", className: "-ml-2 mb-3" })}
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
        className="gap-6"
      >
        <TabsList variant="line" className="w-full justify-start border-b pb-1">
          <TabsTrigger value="horaires" className="flex-none">
            Horaires
          </TabsTrigger>
          <TabsTrigger value="prestations" className="flex-none">
            Prestations
          </TabsTrigger>
          <TabsTrigger value="parametres" className="flex-none">
            Paramètres
          </TabsTrigger>
        </TabsList>
        <TabsContent value="horaires">
          <OpeningHoursForm business={business} />
        </TabsContent>
        <TabsContent value="prestations">
          <EmptyState
            title="Bientôt disponible"
            description="Vous pourrez gérer ici les prestations de ce business, avec leur durée et leur prix."
          />
        </TabsContent>
        <TabsContent value="parametres">
          <BusinessSettingsPanel business={business} />
        </TabsContent>
      </Tabs>
    </>
  );
}
