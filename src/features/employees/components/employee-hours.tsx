import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { OpeningHoursEditor } from "@/features/businesses/components/opening-hours-form";
import type { Business } from "@/features/businesses/types/business.types";
import { useSaveEmployeeHours } from "@/features/employees/hooks/use-save-employee-hours";
import type { Employee } from "@/features/employees/types/employee.types";
import { getErrorMessage } from "@/lib/api/api-error";

type EmployeeHoursProps = {
  business: Business;
  employee: Employee;
  onDone: () => void;
};

export function EmployeeHours({ business, employee, onDone }: EmployeeHoursProps) {
  const saveHours = useSaveEmployeeHours(business.id, employee.id);
  const savedFollows = employee.openingHours === null;
  const [follows, setFollows] = useState(savedFollows);
  const changed = follows !== savedFollows;

  const revert = () => {
    saveHours.reset();
    setFollows(savedFollows);
  };

  const saved = () => {
    toast.success("Horaires enregistrés", { description: employee.name });
    onDone();
  };

  return (
    <div className="flex min-h-0 flex-col gap-5">
      <Field orientation="horizontal">
        <Switch
          id="follow-business"
          className="data-checked:bg-foreground"
          checked={follows}
          disabled={saveHours.isPending}
          onCheckedChange={setFollows}
        />
        <FieldLabel htmlFor="follow-business">Suivre les horaires du salon</FieldLabel>
      </Field>
      {follows ? (
        <>
          <FieldDescription>
            Ses créneaux suivent les horaires du salon, onglet Horaires.
          </FieldDescription>
          {saveHours.isError && <FieldError>{getErrorMessage(saveHours.error)}</FieldError>}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={!changed || saveHours.isPending}
              onClick={revert}
            >
              Annuler
            </Button>
            <Button
              type="button"
              size="lg"
              disabled={!changed || saveHours.isPending}
              onClick={() => saveHours.mutate(null, { onSuccess: saved })}
            >
              {saveHours.isPending ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </div>
        </>
      ) : (
        <OpeningHoursEditor
          openingHours={employee.openingHours ?? business.openingHours}
          changed={changed}
          pending={saveHours.isPending}
          error={saveHours.error}
          onReset={revert}
          onSave={(openingHours) =>
            saveHours.mutateAsync(openingHours).then((employee) => {
              saved();
              return employee.openingHours ?? openingHours;
            })
          }
          note="Seuls les créneaux où le salon est aussi ouvert seront proposés."
        />
      )}
    </div>
  );
}
