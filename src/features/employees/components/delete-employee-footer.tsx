import type { ReactNode } from "react";
import { toast } from "sonner";
import { ConfirmFooter } from "@/components/common/confirm-footer";
import { useDeleteEmployee } from "@/features/employees/hooks/use-delete-employee";
import type { Employee } from "@/features/employees/types/employee.types";

type DeleteEmployeeFooterProps = {
  businessId: string;
  employee: Employee;
  onDeleted: () => void;
  children: ReactNode;
};

export function DeleteEmployeeFooter({
  businessId,
  employee,
  onDeleted,
  children,
}: DeleteEmployeeFooterProps) {
  const deleteEmployee = useDeleteEmployee(businessId, employee.id);

  return (
    <ConfirmFooter
      label="Supprimer"
      title={`Supprimer « ${employee.name} » ?`}
      description="S’il a déjà eu des rendez-vous, il sera archivé : son historique et ses encaissements restent dans la comptabilité et vous pourrez le restaurer. Sinon, il sera supprimé définitivement."
      pending={deleteEmployee.isPending}
      error={deleteEmployee.error}
      onCancel={deleteEmployee.reset}
      onConfirm={() =>
        deleteEmployee.mutate(undefined, {
          onSuccess: ({ outcome }) => {
            toast.success(
              outcome === "archived" ? "Collaborateur archivé" : "Collaborateur supprimé",
              { description: employee.name },
            );
            onDeleted();
          },
        })
      }
    >
      {children}
    </ConfirmFooter>
  );
}
