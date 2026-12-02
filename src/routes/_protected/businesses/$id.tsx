import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ChevronLeftIcon, PencilIcon } from "lucide-react";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { OpeningHoursForm } from "@/features/businesses/components/opening-hours-form";
import { DeleteBusinessDialog } from "@/features/businesses/components/delete-business-dialog";
import { BusinessFormDialog } from "@/features/businesses/components/business-form-dialog";
import { businessQueryOptions, useBusiness } from "@/features/businesses/hooks/use-business";
import { isApiError } from "@/lib/api/api-error";

export const Route = createFileRoute("/_protected/businesses/$id")({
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
      <PageHeader
        title={business.name}
        description={business.description}
        actions={
          <div className="flex gap-2">
            <DeleteBusinessDialog business={business} />
            <BusinessFormDialog
              business={business}
              trigger={
                <Button variant="outline" size="lg">
                  <PencilIcon data-icon="inline-start" />
                  Modifier
                </Button>
              }
            />
          </div>
        }
      />
      <section aria-labelledby="hours-title" className="mb-8 flex flex-col gap-3">
        <h2 id="hours-title" className="font-heading text-lg font-semibold tracking-tight">
          Horaires
        </h2>
        <OpeningHoursForm business={business} />
      </section>
      <section aria-labelledby="services-title" className="flex flex-col gap-3">
        <h2 id="services-title" className="font-heading text-lg font-semibold tracking-tight">
          Prestations
        </h2>
        <EmptyState
          title="Bientôt disponible"
          description="Vous pourrez gérer ici les prestations de ce business, avec leur durée et leur prix."
        />
      </section>
    </>
  );
}
