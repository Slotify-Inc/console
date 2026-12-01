import { createFileRoute } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { BusinessFormDialog } from "@/features/businesses/components/business-form-dialog";
import { BusinessList } from "@/features/businesses/components/business-list";
import { businessesQueryOptions, useBusinesses } from "@/features/businesses/hooks/use-businesses";

export const Route = createFileRoute("/_protected/businesses/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(businessesQueryOptions()),
  head: () => ({ meta: [{ title: "Établissements · Slotify" }] }),
  component: BusinessesPage,
});

function BusinessesPage() {
  const { data: businesses } = useBusinesses();

  return (
    <>
      <PageHeader
        title="Établissements"
        description={
          businesses.length === 1 ? "1 établissement" : `${businesses.length} établissements`
        }
        actions={
          businesses.length > 0 && (
            <BusinessFormDialog
              trigger={
                <Button size="lg">
                  <PlusIcon data-icon="inline-start" />
                  Nouveau
                </Button>
              }
            />
          )
        }
      />
      <BusinessList businesses={businesses} />
    </>
  );
}
