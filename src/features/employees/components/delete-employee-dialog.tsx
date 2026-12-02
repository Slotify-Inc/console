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
import { useDeleteEmployee } from "@/features/employees/hooks/use-delete-employee";
import type { Employee } from "@/features/employees/types/employee.types";
import { getErrorMessage } from "@/lib/api/api-error";

type DeleteEmployeeDialogProps = {
  businessId: string;
  employee: Employee;
  onDeleted: () => void;
};

export function DeleteEmployeeDialog({
  businessId,
  employee,
  onDeleted,
}: DeleteEmployeeDialogProps) {
  const deleteEmployee = useDeleteEmployee(businessId, employee.id);

  return (
    <AlertDialog onOpenChange={(open) => !open && deleteEmployee.reset()}>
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
          <AlertDialogTitle>Supprimer « {employee.name} » ?</AlertDialogTitle>
          <AlertDialogDescription>
            Ses rendez-vous seront aussi supprimés, y compris les passés. Pour garder l'historique,
            désactivez plutôt ce collaborateur. Cette action est irréversible.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {deleteEmployee.isError && <FieldError>{getErrorMessage(deleteEmployee.error)}</FieldError>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteEmployee.isPending}>Annuler</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={deleteEmployee.isPending}
            onClick={() =>
              deleteEmployee.mutate(undefined, {
                onSuccess: () => {
                  toast.success("Collaborateur supprimé", { description: employee.name });
                  onDeleted();
                },
              })
            }
          >
            {deleteEmployee.isPending ? "Suppression…" : "Supprimer"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
