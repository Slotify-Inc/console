import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { useDeleteCategory } from "@/features/catalog/hooks/use-delete-category";
import type { CatalogSection } from "@/features/catalog/types/catalog.types";
import { getErrorMessage } from "@/lib/api/api-error";

type DeleteCategoryDialogProps = {
  businessId: string;
  section: CatalogSection;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function DeleteCategoryDialog({
  businessId,
  section,
  open,
  onOpenChange,
}: DeleteCategoryDialogProps) {
  const deleteCategory = useDeleteCategory(businessId, section.id);
  const count = section.services.length;

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) deleteCategory.reset();
        onOpenChange(next);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Supprimer « {section.name} » ?</AlertDialogTitle>
          <AlertDialogDescription>
            {count === 0
              ? "Cette catégorie est vide."
              : count === 1
                ? "Sa prestation passera dans « Autres »."
                : `Ses ${count} prestations passeront dans « Autres ».`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {deleteCategory.isError && <FieldError>{getErrorMessage(deleteCategory.error)}</FieldError>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteCategory.isPending}>Annuler</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={deleteCategory.isPending}
            onClick={() =>
              deleteCategory.mutate(undefined, {
                onSuccess: () => {
                  toast.success("Catégorie supprimée", { description: section.name });
                  onOpenChange(false);
                },
              })
            }
          >
            {deleteCategory.isPending ? "Suppression…" : "Supprimer"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
