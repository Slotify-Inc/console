import { Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { useDeleteService } from "@/features/catalog/hooks/use-delete-service";
import type { Service } from "@/features/catalog/types/catalog.types";
import { getErrorMessage } from "@/lib/api/api-error";

type DeleteServiceDialogProps = {
  businessId: string;
  service: Service;
  onDeleted: () => void;
};

export function DeleteServiceDialog({ businessId, service, onDeleted }: DeleteServiceDialogProps) {
  const deleteService = useDeleteService(businessId, service.id);

  return (
    <AlertDialog onOpenChange={(open) => !open && deleteService.reset()}>
      <AlertDialogTrigger
        render={
          <Button type="button" variant="ghost" size="lg" className="text-destructive sm:mr-auto">
            <Trash2Icon data-icon="inline-start" />
            Supprimer
          </Button>
        }
      />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Supprimer « {service.name} » ?</AlertDialogTitle>
          <AlertDialogDescription>
            Cette prestation sera définitivement supprimée. Cette action est irréversible.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {deleteService.isError && <FieldError>{getErrorMessage(deleteService.error)}</FieldError>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteService.isPending}>Annuler</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={deleteService.isPending}
            onClick={() =>
              deleteService.mutate(undefined, {
                onSuccess: () => {
                  toast.success("Prestation supprimée", { description: service.name });
                  onDeleted();
                },
              })
            }
          >
            {deleteService.isPending ? "Suppression…" : "Supprimer"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
