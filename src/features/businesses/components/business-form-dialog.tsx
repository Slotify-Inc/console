import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { toast } from "sonner";
import { Schema } from "effect";
import { useState } from "react";
import type { ReactElement } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useSaveBusiness } from "@/features/businesses/hooks/use-save-business";
import { businessFormSchema } from "@/features/businesses/schemas/business.schema";
import type { Business } from "@/features/businesses/types/business.types";
import { getErrorMessage, isApiError } from "@/lib/api/api-error";

const resolver = standardSchemaResolver(Schema.toStandardSchemaV1(businessFormSchema));

type BusinessFormDialogProps = {
  business?: Business;
  trigger: ReactElement;
};

export function BusinessFormDialog({ business, trigger }: BusinessFormDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      {/* A bottom sheet on phones, a centered dialog from sm up. */}
      <DialogContent className="gap-5 max-sm:top-auto max-sm:bottom-0 max-sm:max-w-full max-sm:translate-y-0 max-sm:rounded-b-none max-sm:pb-[max(1rem,env(safe-area-inset-bottom))] sm:max-w-md max-sm:data-open:slide-in-from-bottom-10 max-sm:data-open:zoom-in-100 max-sm:data-closed:slide-out-to-bottom-10 max-sm:data-closed:zoom-out-100">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold tracking-tight">
            {business ? "Modifier le business" : "Nouveau business"}
          </DialogTitle>
          <DialogDescription>
            {business ? "Les changements sont visibles immédiatement." : "Le nom doit être unique."}
          </DialogDescription>
        </DialogHeader>
        {/* Unmounted on close: the form starts fresh on every opening. */}
        <BusinessForm business={business} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function BusinessForm({ business, onDone }: { business?: Business; onDone: () => void }) {
  const saveBusiness = useSaveBusiness(business?.id);
  const form = useForm({
    resolver,
    defaultValues: {
      name: business?.name ?? "",
      description: business?.description ?? "",
    },
  });

  const onSubmit = form.handleSubmit((input) =>
    saveBusiness.mutate(input, {
      onSuccess: (saved) => {
        toast.success(business ? "Business modifié" : "Business créé", { description: saved.name });
        onDone();
      },
      onError: (error) => {
        if (isApiError(error, 409)) {
          form.setError(
            "name",
            { message: "Un business porte déjà ce nom" },
            { shouldFocus: true },
          );
        }
      },
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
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
                maxLength={255}
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="description"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Description</FieldLabel>
              <Textarea
                {...field}
                id={field.name}
                rows={4}
                maxLength={1024}
                className="max-h-64"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid ? (
                <FieldError errors={[fieldState.error]} />
              ) : (
                <FieldDescription className="text-right tabular-nums">
                  {field.value.length} / 1024
                </FieldDescription>
              )}
            </Field>
          )}
        />
        {saveBusiness.isError && !isApiError(saveBusiness.error, 409) && (
          <FieldError>{getErrorMessage(saveBusiness.error)}</FieldError>
        )}
      </FieldGroup>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" size="lg" />}>Annuler</DialogClose>
        <Button type="submit" size="lg" disabled={saveBusiness.isPending}>
          {saveBusiness.isPending ? "Enregistrement…" : business ? "Enregistrer" : "Créer"}
        </Button>
      </DialogFooter>
    </form>
  );
}
