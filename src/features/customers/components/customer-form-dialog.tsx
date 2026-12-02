import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Schema } from "effect";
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
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useUpdateCustomer } from "@/features/customers/hooks/use-update-customer";
import { customerFormSchema } from "@/features/customers/schemas/customer.schema";
import type { Customer } from "@/features/customers/types/customer.types";
import { getErrorMessage } from "@/lib/api/api-error";

const resolver = standardSchemaResolver(Schema.toStandardSchemaV1(customerFormSchema));

type CustomerFormDialogProps = {
  businessId: string;
  customer: Customer | null;
  onOpenChange: (open: boolean) => void;
};

export function CustomerFormDialog({
  businessId,
  customer,
  onOpenChange,
}: CustomerFormDialogProps) {
  return (
    <Dialog open={customer !== null} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 max-sm:top-auto max-sm:bottom-0 max-sm:max-w-full max-sm:translate-y-0 max-sm:rounded-b-none max-sm:pb-[max(1rem,env(safe-area-inset-bottom))] sm:max-w-md max-sm:data-open:slide-in-from-bottom-10 max-sm:data-open:zoom-in-100 max-sm:data-closed:slide-out-to-bottom-10 max-sm:data-closed:zoom-out-100">
        {customer && (
          <>
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold tracking-tight">
                Modifier le client
              </DialogTitle>
              <DialogDescription>
                Appliqué à ses {customer.appointmentCount} rendez-vous dans ce business
                {customer.userId ? ", sans toucher à son compte client." : "."}
              </DialogDescription>
            </DialogHeader>
            <CustomerForm
              key={customer.key}
              businessId={businessId}
              customer={customer}
              onDone={() => onOpenChange(false)}
            />
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function CustomerForm({
  businessId,
  customer,
  onDone,
}: {
  businessId: string;
  customer: Customer;
  onDone: () => void;
}) {
  const updateCustomer = useUpdateCustomer(businessId, customer.key);
  const form = useForm({
    resolver,
    defaultValues: { customerName: customer.name, customerPhone: customer.phone ?? "" },
  });

  const onSubmit = form.handleSubmit((input) =>
    updateCustomer.mutate(input, {
      onSuccess: () => {
        toast.success("Client modifié", { description: input.customerName });
        onDone();
      },
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <FieldGroup>
        <Controller
          name="customerName"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Nom</FieldLabel>
              <Input
                {...field}
                id={field.name}
                autoComplete="off"
                maxLength={100}
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="customerPhone"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Téléphone</FieldLabel>
              <Input
                {...field}
                id={field.name}
                type="tel"
                inputMode="tel"
                autoComplete="off"
                placeholder="Facultatif"
                className="font-mono"
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        {updateCustomer.isError && <FieldError>{getErrorMessage(updateCustomer.error)}</FieldError>}
      </FieldGroup>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" size="lg" />}>Annuler</DialogClose>
        <Button type="submit" size="lg" disabled={updateCustomer.isPending}>
          {updateCustomer.isPending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </DialogFooter>
    </form>
  );
}
