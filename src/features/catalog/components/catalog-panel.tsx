import { EllipsisIcon, FolderPlusIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { ArchivedSection } from "@/components/common/archived-section";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CategoryFormDialog } from "@/features/catalog/components/category-form-dialog";
import { DeleteCategoryDialog } from "@/features/catalog/components/delete-category-dialog";
import { ServiceFormDialog } from "@/features/catalog/components/service-form-dialog";
import { ServiceRow } from "@/features/catalog/components/service-row";
import { SortableItem, SortableList } from "@/features/catalog/components/sortable-list";
import { useCatalog } from "@/features/catalog/hooks/use-catalog";
import { useReorderCatalog } from "@/features/catalog/hooks/use-reorder-catalog";
import { useRestoreService } from "@/features/catalog/hooks/use-restore-service";
import { getErrorMessage } from "@/lib/api/api-error";
import { formatDuration, formatPrice } from "@/lib/utils/format";
import type {
  CatalogSection,
  Service,
  ServiceCategory,
} from "@/features/catalog/types/catalog.types";

type ServiceDialogState = { service?: Service; categoryId?: string | null };
type CategoryDialogState = { category?: ServiceCategory };
type DeleteDialogState = { section: CatalogSection };

export function CatalogPanel({ businessId }: { businessId: string }) {
  const { data: catalog } = useCatalog(businessId);
  const reorder = useReorderCatalog(businessId);
  const restore = useRestoreService(businessId);
  const [serviceDialog, setServiceDialog] = useState<ServiceDialogState | null>(null);
  const [categoryDialog, setCategoryDialog] = useState<CategoryDialogState | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<DeleteDialogState | null>(null);

  const categories = catalog.categories.map(({ id, name }) => ({ id, name }));
  const isEmpty = catalog.categories.length === 0 && catalog.uncategorized.length === 0;

  const services = (categoryId: string | null, list: readonly Service[]) =>
    list.length === 0 ? (
      <p className="pt-1 pr-4 pb-3 pl-11 text-sm text-muted-foreground sm:pl-14 pointer-coarse:pl-15 pointer-coarse:sm:pl-18">
        Aucune prestation
      </p>
    ) : (
      <SortableList
        ids={list.map((service) => service.id)}
        onReorder={(ids) => reorder.mutate({ kind: "services", categoryId, ids })}
      >
        <div className="pb-1 pl-6 sm:pl-8">
          {list.map((service) => (
            <SortableItem key={service.id} id={service.id} handleLabel={`Déplacer ${service.name}`}>
              {(handle) => (
                <ServiceRow
                  service={service}
                  handle={handle}
                  onEdit={() => setServiceDialog({ service })}
                />
              )}
            </SortableItem>
          ))}
        </div>
      </SortableList>
    );

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end">
        <Button variant="outline" onClick={() => setCategoryDialog({})}>
          <FolderPlusIcon data-icon="inline-start" />
          <span className="sm:hidden">Catégorie</span>
          <span className="max-sm:hidden">Nouvelle catégorie</span>
        </Button>
        <Button onClick={() => setServiceDialog({})}>
          <PlusIcon data-icon="inline-start" />
          <span className="sm:hidden">Prestation</span>
          <span className="max-sm:hidden">Nouvelle prestation</span>
        </Button>
      </div>

      {isEmpty ? (
        <EmptyState
          title="Aucune prestation"
          description="Créez vos prestations et regroupez-les en catégories pour les présenter clairement à vos clients."
        />
      ) : (
        <Card className="gap-0 rounded-2xl py-0">
          <SortableList
            ids={catalog.categories.map((section) => section.id)}
            onReorder={(ids) => reorder.mutate({ kind: "categories", ids })}
          >
            {catalog.categories.map((section) => (
              <SortableItem
                key={section.id}
                id={section.id}
                handleLabel={`Déplacer la catégorie ${section.name}`}
                className="border-t first:border-t-0"
              >
                {(handle) => (
                  <section aria-label={section.name}>
                    <SectionHeader
                      handle={handle}
                      title={section.name}
                      count={section.services.length}
                      menu={
                        <SectionMenu
                          name={section.name}
                          onAdd={() => setServiceDialog({ categoryId: section.id })}
                          onRename={() =>
                            setCategoryDialog({ category: { id: section.id, name: section.name } })
                          }
                          onDelete={() => setDeleteDialog({ section })}
                        />
                      }
                    />
                    {services(section.id, section.services)}
                  </section>
                )}
              </SortableItem>
            ))}
          </SortableList>
          {catalog.uncategorized.length > 0 && (
            <section aria-label="Autres" className="border-t first:border-t-0">
              {catalog.categories.length > 0 ? (
                <SectionHeader title="Autres" count={catalog.uncategorized.length} />
              ) : (
                <div className="h-1" />
              )}
              {services(null, catalog.uncategorized)}
            </section>
          )}
        </Card>
      )}

      {!isEmpty && (
        <p className="px-1 text-xs text-muted-foreground">
          Glissez les poignées pour changer l'ordre affiché aux clients.
        </p>
      )}

      <ArchivedSection
        items={catalog.archived.map((service) => ({
          id: service.id,
          name: service.name,
          description: `${formatDuration(service.durationMinutes)} · ${formatPrice(service.priceCents)}`,
        }))}
        restoringId={restore.isPending ? restore.variables : undefined}
        onRestore={(service) =>
          restore.mutate(service.id, {
            onSuccess: () => toast.success("Prestation restaurée", { description: service.name }),
            onError: (error) => toast.error(getErrorMessage(error)),
          })
        }
      />

      <ServiceFormDialog
        businessId={businessId}
        categories={categories}
        service={serviceDialog?.service}
        categoryId={serviceDialog?.categoryId}
        open={serviceDialog !== null}
        onOpenChange={(open) => !open && setServiceDialog(null)}
      />
      <CategoryFormDialog
        businessId={businessId}
        category={categoryDialog?.category}
        open={categoryDialog !== null}
        onOpenChange={(open) => !open && setCategoryDialog(null)}
      />
      {deleteDialog && (
        <DeleteCategoryDialog
          businessId={businessId}
          section={deleteDialog.section}
          open
          onOpenChange={(open) => !open && setDeleteDialog(null)}
        />
      )}
    </div>
  );
}

type SectionHeaderProps = {
  title: string;
  count: number;
  handle?: ReactNode;
  menu?: ReactNode;
};

function SectionHeader({ title, count, handle, menu }: SectionHeaderProps) {
  return (
    <div className="flex items-center gap-1 pt-3 pr-2 pb-1 pl-1 sm:pl-4">
      {handle ?? <span aria-hidden className="size-7 shrink-0 pointer-coarse:size-11" />}
      <h3 className="flex-1 px-2 text-sm font-medium">
        {title}{" "}
        <span className="font-mono font-normal text-muted-foreground tabular-nums">{count}</span>
      </h3>
      {menu}
    </div>
  );
}

type SectionMenuProps = {
  name: string;
  onAdd: () => void;
  onRename: () => void;
  onDelete: () => void;
};

function SectionMenu({ name, onAdd, onRename, onDelete }: SectionMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="icon-sm" aria-label={`Actions pour ${name}`}>
            <EllipsisIcon />
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-auto">
        <DropdownMenuItem onClick={onAdd}>
          <PlusIcon />
          Ajouter une prestation
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onRename}>
          <PencilIcon />
          Renommer
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={onDelete}>
          <Trash2Icon />
          Supprimer
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
