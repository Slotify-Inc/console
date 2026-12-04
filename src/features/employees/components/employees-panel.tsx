import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ArchivedSection } from "@/components/common/archived-section";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Business } from "@/features/businesses/types/business.types";
import { SortableItem, SortableList } from "@/features/catalog/components/sortable-list";
import { useCatalog } from "@/features/catalog/hooks/use-catalog";
import { EmployeeFormDialog } from "@/features/employees/components/employee-form-dialog";
import { EmployeeRow } from "@/features/employees/components/employee-row";
import { useEmployees } from "@/features/employees/hooks/use-employees";
import { useRestoreEmployee } from "@/features/employees/hooks/use-restore-employee";
import { useReorderEmployees } from "@/features/employees/hooks/use-reorder-employees";
import { EMPLOYEE_COLORS } from "@/features/employees/schemas/employee.schema";
import { getErrorMessage } from "@/lib/api/api-error";

type FormDialogState = { id?: string };

export function EmployeesPanel({ business }: { business: Business }) {
  const { data: all } = useEmployees(business.id);
  const employees = all.filter((employee) => !employee.archived);
  const archived = all.filter((employee) => employee.archived);
  const restore = useRestoreEmployee(business.id);
  const { data: catalog } = useCatalog(business.id);
  const reorder = useReorderEmployees(business.id);
  const [formDialog, setFormDialog] = useState<FormDialogState | null>(null);

  const serviceIds = new Set(
    [...catalog.categories.flatMap((section) => section.services), ...catalog.uncategorized].map(
      (service) => service.id,
    ),
  );
  const usedColors = new Set(employees.map((employee) => employee.color));
  const defaultColor =
    EMPLOYEE_COLORS.find((color) => !usedColors.has(color)) ?? EMPLOYEE_COLORS[0];
  const editing = employees.find((employee) => employee.id === formDialog?.id);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-2 sm:flex sm:justify-end">
        <Button onClick={() => setFormDialog({})}>
          <PlusIcon data-icon="inline-start" />
          Nouveau collaborateur
        </Button>
      </div>

      {employees.length === 0 ? (
        <EmptyState
          title="Aucun collaborateur"
          description="Ajoutez vos collaborateurs et les prestations qu'ils réalisent pour proposer des créneaux."
        />
      ) : (
        <>
          <Card className="gap-0 rounded-2xl py-1">
            <SortableList
              ids={employees.map((employee) => employee.id)}
              onReorder={(ids) => reorder.mutate(ids)}
            >
              {employees.map((employee) => (
                <SortableItem
                  key={employee.id}
                  id={employee.id}
                  handleLabel={`Déplacer ${employee.name}`}
                >
                  {(handle) => (
                    <EmployeeRow
                      employee={employee}
                      serviceCount={employee.serviceIds.filter((id) => serviceIds.has(id)).length}
                      handle={handle}
                      onEdit={() => setFormDialog({ id: employee.id })}
                    />
                  )}
                </SortableItem>
              ))}
            </SortableList>
          </Card>
          <p className="px-1 text-xs text-muted-foreground">
            Glissez les poignées pour changer l'ordre affiché aux clients.
          </p>
        </>
      )}

      <ArchivedSection
        items={archived}
        restoringId={restore.isPending ? restore.variables : undefined}
        onRestore={(employee) =>
          restore.mutate(employee.id, {
            onSuccess: () =>
              toast.success("Collaborateur restauré", { description: employee.name }),
            onError: (error) => toast.error(getErrorMessage(error)),
          })
        }
      />

      <EmployeeFormDialog
        key={formDialog?.id ?? "new"}
        business={business}
        catalog={catalog}
        employee={editing}
        defaultColor={defaultColor}
        open={formDialog !== null}
        onOpenChange={(open) => !open && setFormDialog(null)}
      />
    </div>
  );
}
