import { Link } from "@tanstack/react-router";
import { ChevronRightIcon, PlusIcon } from "lucide-react";
import { toast } from "sonner";
import { ArchivedSection } from "@/components/common/archived-section";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { BusinessFormDialog } from "@/features/businesses/components/business-form-dialog";
import { useArchivedBusinesses } from "@/features/businesses/hooks/use-archived-businesses";
import { useRestoreBusiness } from "@/features/businesses/hooks/use-restore-business";
import { useReorderBusinesses } from "@/features/businesses/hooks/use-reorder-businesses";
import { SortableItem, SortableList } from "@/features/catalog/components/sortable-list";
import type { BusinessLite } from "@/features/businesses/types/business.types";
import { getErrorMessage } from "@/lib/api/api-error";

type BusinessListProps = { businesses: readonly BusinessLite[] };

function SortableBusinessList({ businesses }: BusinessListProps) {
  const reorder = useReorderBusinesses();

  return (
    <div className="flex flex-col gap-2">
      <div className="divide-y overflow-hidden rounded-2xl border bg-card">
        <SortableList
          ids={businesses.map((business) => business.id)}
          onReorder={(ids) => reorder.mutate(ids)}
        >
          {businesses.map((business) => (
            <SortableItem
              key={business.id}
              id={business.id}
              handleLabel={`Déplacer ${business.name}`}
              className="relative flex items-center gap-1 pr-4 pl-2 transition-colors hover:bg-muted/60 has-focus-visible:bg-muted"
            >
              {(handle) => (
                <>
                  <span className="relative z-10">{handle}</span>
                  <Link
                    to="/businesses/$id"
                    params={{ id: business.id }}
                    className="flex min-w-0 flex-1 items-center gap-4 py-3.5 outline-none after:absolute after:inset-0"
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5 md:flex-row md:items-center md:gap-4">
                      <span className="truncate font-medium md:w-1/3 md:shrink-0">
                        {business.name}
                      </span>
                      <span className="line-clamp-2 text-sm text-muted-foreground md:line-clamp-1">
                        {business.description}
                      </span>
                    </span>
                    <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
                  </Link>
                </>
              )}
            </SortableItem>
          ))}
        </SortableList>
      </div>
      <p className="px-1 text-xs text-muted-foreground">
        Glissez les poignées pour changer l’ordre. Le premier business est celui ouvert par défaut
        dans le tableau de bord et le planning.
      </p>
    </div>
  );
}

function ArchivedBusinesses() {
  const { data: archived = [] } = useArchivedBusinesses();
  const restore = useRestoreBusiness();

  return (
    <ArchivedSection
      items={archived}
      restoringId={restore.isPending ? restore.variables : undefined}
      onRestore={(business) =>
        restore.mutate(business.id, {
          onSuccess: () => toast.success("Business restauré", { description: business.name }),
          onError: (error) => toast.error(getErrorMessage(error)),
        })
      }
    />
  );
}

export function BusinessList({ businesses }: BusinessListProps) {
  return (
    <div className="flex flex-col gap-6">
      {businesses.length === 0 ? <NoBusiness /> : <SortableBusinessList businesses={businesses} />}
      <ArchivedBusinesses />
    </div>
  );
}

function NoBusiness() {
  return (
    <EmptyState
      title="Aucun business"
      description="Créez le premier pour commencer."
      action={
        <BusinessFormDialog
          trigger={
            <Button size="lg">
              <PlusIcon data-icon="inline-start" />
              Nouveau business
            </Button>
          }
        />
      }
    />
  );
}
