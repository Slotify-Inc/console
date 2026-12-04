import { useNavigate } from "@tanstack/react-router";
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
import { useDeleteBusiness } from "@/features/businesses/hooks/use-delete-business";
import type { Business } from "@/features/businesses/types/business.types";
import { getErrorMessage } from "@/lib/api/api-error";

export function DeleteBusinessDialog({ business }: { business: Business }) {
  const deleteBusiness = useDeleteBusiness(business.id);
  const navigate = useNavigate();

  return (
    <AlertDialog onOpenChange={(open) => !open && deleteBusiness.reset()}>
      <AlertDialogTrigger
        render={
          <Button variant="destructive" size="lg">
            <Trash2Icon data-icon="inline-start" />
            Supprimer
          </Button>
        }
      />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Supprimer « {business.name} » ?</AlertDialogTitle>
          <AlertDialogDescription>
            S’il a déjà eu des rendez-vous, il sera archivé : son historique et ses encaissements
            sont conservés et vous pourrez le restaurer depuis la liste des business. Sinon, il sera
            supprimé définitivement.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {deleteBusiness.isError && <FieldError>{getErrorMessage(deleteBusiness.error)}</FieldError>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteBusiness.isPending}>Annuler</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={deleteBusiness.isPending}
            onClick={() =>
              deleteBusiness.mutate(undefined, {
                onSuccess: ({ outcome }) => {
                  toast.success(outcome === "archived" ? "Business archivé" : "Business supprimé", {
                    description: business.name,
                  });
                  return navigate({ to: "/businesses", replace: true });
                },
              })
            }
          >
            {deleteBusiness.isPending ? "Suppression…" : "Supprimer"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
