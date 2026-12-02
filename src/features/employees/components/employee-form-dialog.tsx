import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Schema } from "effect";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { Business } from "@/features/businesses/types/business.types";
import type { Catalog } from "@/features/catalog/types/catalog.types";
import { ColorPicker } from "@/features/employees/components/color-picker";
import { DeleteEmployeeDialog } from "@/features/employees/components/delete-employee-dialog";
import { EmployeeHours } from "@/features/employees/components/employee-hours";
import { ServicesPicker } from "@/features/employees/components/services-picker";
import { useSaveEmployee } from "@/features/employees/hooks/use-save-employee";
import { employeeFormSchema } from "@/features/employees/schemas/employee.schema";
import type { Employee } from "@/features/employees/types/employee.types";
import { getErrorMessage, isApiError } from "@/lib/api/api-error";
import { cn } from "@/lib/utils/cn";

const resolver = standardSchemaResolver(Schema.toStandardSchemaV1(employeeFormSchema));

type EmployeeFormDialogProps = {
  business: Business;
  catalog: Catalog;
  employee?: Employee;
  defaultColor: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function EmployeeFormDialog({
  open,
  onOpenChange,
  employee,
  ...props
}: EmployeeFormDialogProps) {
  const [showHours, setShowHours] = useState(false);
  const hours = showHours && employee;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto max-sm:top-auto max-sm:bottom-0 max-sm:max-w-full max-sm:translate-y-0 max-sm:rounded-b-none max-sm:pb-[max(1rem,env(safe-area-inset-bottom))] max-sm:data-open:slide-in-from-bottom-10 max-sm:data-open:zoom-in-100 max-sm:data-closed:slide-out-to-bottom-10 max-sm:data-closed:zoom-out-100",
          hours ? "flex flex-col overflow-hidden sm:max-w-2xl" : "sm:max-w-md",
        )}
      >
        {hours ? (
          <DialogHeader>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="-ml-2 self-start"
              onClick={() => setShowHours(false)}
            >
              <ChevronLeftIcon data-icon="inline-start" />
              Retour
            </Button>
            <DialogTitle className="text-lg font-semibold tracking-tight">
              Horaires de {employee.name}
            </DialogTitle>
            <DialogDescription>Jours et heures où il est réservable.</DialogDescription>
          </DialogHeader>
        ) : (
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold tracking-tight">
              {employee ? "Modifier le collaborateur" : "Nouveau collaborateur"}
            </DialogTitle>
            <DialogDescription>
              {employee ? employee.name : "Il suivra les horaires du salon, modifiables ensuite."}
            </DialogDescription>
          </DialogHeader>
        )}
        {hours && (
          <EmployeeHours
            business={props.business}
            employee={employee}
            onDone={() => setShowHours(false)}
          />
        )}
        <EmployeeForm
          employee={employee}
          hidden={Boolean(hours)}
          onOpenHours={() => setShowHours(true)}
          onDone={() => onOpenChange(false)}
          {...props}
        />
      </DialogContent>
    </Dialog>
  );
}

type EmployeeFormProps = Omit<EmployeeFormDialogProps, "open" | "onOpenChange"> & {
  hidden: boolean;
  onOpenHours: () => void;
  onDone: () => void;
};

function EmployeeForm({
  business,
  catalog,
  employee,
  defaultColor,
  hidden,
  onOpenHours,
  onDone,
}: EmployeeFormProps) {
  const businessId = business.id;
  const saveEmployee = useSaveEmployee(businessId, employee?.id);
  const form = useForm({
    resolver,
    defaultValues: {
      name: employee?.name ?? "",
      color: employee?.color ?? defaultColor,
      active: employee?.active ?? true,
      serviceIds: employee?.serviceIds ?? [],
    },
  });

  const onSubmit = form.handleSubmit((values) =>
    saveEmployee.mutate(values, {
      onSuccess: (saved) => {
        toast.success(employee ? "Collaborateur modifié" : "Collaborateur ajouté", {
          description: saved.name,
        });
        onDone();
      },
      onError: (error) => {
        if (isApiError(error, 409))
          form.setError("name", { message: "Un collaborateur porte déjà ce nom" });
      },
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate hidden={hidden} className="flex flex-col gap-5">
      <FieldGroup>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Nom</FieldLabel>
              <Input
                {...field}
                id={field.name}
                autoComplete="off"
                maxLength={100}
                placeholder="Prénom ou surnom"
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="color"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Couleur</FieldLabel>
              <ColorPicker id={field.name} value={field.value} onChange={field.onChange} />
              <FieldDescription>Repère ses rendez-vous dans l'agenda.</FieldDescription>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="serviceIds"
          control={form.control}
          render={({ field }) => (
            <Field>
              <FieldLabel>Prestations réalisées</FieldLabel>
              <ServicesPicker catalog={catalog} value={field.value} onChange={field.onChange} />
            </Field>
          )}
        />
        {employee && (
          <Field>
            <FieldLabel>Horaires de travail</FieldLabel>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="justify-between font-normal"
              onClick={onOpenHours}
            >
              {employee.openingHours ? "Horaires personnalisés" : "Horaires du salon"}
              <ChevronRightIcon data-icon="inline-end" className="text-muted-foreground" />
            </Button>
          </Field>
        )}
        <Controller
          name="active"
          control={form.control}
          render={({ field }) => (
            <Field orientation="horizontal">
              <Switch
                id={field.name}
                className="data-checked:bg-foreground"
                checked={field.value}
                onCheckedChange={field.onChange}
              />
              <FieldLabel htmlFor={field.name}>Réservable par les clients</FieldLabel>
            </Field>
          )}
        />
        {saveEmployee.isError && !form.formState.errors.name && (
          <FieldError>{getErrorMessage(saveEmployee.error)}</FieldError>
        )}
      </FieldGroup>
      <DialogFooter>
        {employee && (
          <DeleteEmployeeDialog businessId={businessId} employee={employee} onDeleted={onDone} />
        )}
        <DialogClose render={<Button variant="outline" size="lg" />}>Annuler</DialogClose>
        <Button type="submit" size="lg" disabled={saveEmployee.isPending}>
          {saveEmployee.isPending ? "Enregistrement…" : employee ? "Enregistrer" : "Ajouter"}
        </Button>
      </DialogFooter>
    </form>
  );
}
