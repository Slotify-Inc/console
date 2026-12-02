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
import { useDeleteAdmin } from "@/features/account/hooks/use-delete-admin";
import type { User } from "@/features/auth/types/auth.types";
import { getErrorMessage } from "@/lib/api/api-error";

type DeleteAdminDialogProps = {
  admin: User | null;
  onOpenChange: (open: boolean) => void;
};

export function DeleteAdminDialog({ admin, onOpenChange }: DeleteAdminDialogProps) {
  const deleteAdmin = useDeleteAdmin();

  return (
    <AlertDialog
      open={admin !== null}
      onOpenChange={(open) => {
        if (!open) deleteAdmin.reset();
        onOpenChange(open);
      }}
    >
      <AlertDialogContent>
        {admin && (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {`Supprimer ${admin.firstName} ${admin.lastName} ?`}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {
                  "Son compte sera définitivement supprimé. Ses rendez-vous restent, sans lien vers lui."
                }
              </AlertDialogDescription>
            </AlertDialogHeader>
            {deleteAdmin.isError && <FieldError>{getErrorMessage(deleteAdmin.error)}</FieldError>}
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deleteAdmin.isPending}>Annuler</AlertDialogCancel>
              <Button
                variant="destructive"
                disabled={deleteAdmin.isPending}
                onClick={() =>
                  deleteAdmin.mutate(admin.id, {
                    onSuccess: () => {
                      toast.success("Admin supprimé", {
                        description: `${admin.firstName} ${admin.lastName}`,
                      });
                      onOpenChange(false);
                    },
                  })
                }
              >
                {deleteAdmin.isPending ? "Suppression…" : "Supprimer"}
              </Button>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}
