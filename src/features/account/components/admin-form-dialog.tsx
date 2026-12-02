import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Schema } from "effect";
import { useState } from "react";
import type { ReactElement } from "react";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useCreateAdmin } from "@/features/account/hooks/use-create-admin";
import { adminFormSchema } from "@/features/account/schemas/account.schema";
import type { AdminInput } from "@/features/account/types/account.types";
import { getErrorMessage, isApiError } from "@/lib/api/api-error";

const resolver = standardSchemaResolver(Schema.toStandardSchemaV1(adminFormSchema));

const FIELDS = [
  { name: "firstName", label: "Prénom", type: "text", autoComplete: "off", mono: false },
  { name: "lastName", label: "Nom", type: "text", autoComplete: "off", mono: false },
  { name: "email", label: "Adresse e-mail", type: "email", autoComplete: "off", mono: false },
  { name: "phoneNumber", label: "Téléphone", type: "tel", autoComplete: "off", mono: true },
  {
    name: "password",
    label: "Mot de passe",
    type: "password",
    autoComplete: "new-password",
    mono: false,
  },
] as const;

const EMPTY: AdminInput = { firstName: "", lastName: "", email: "", phoneNumber: "", password: "" };

export function AdminFormDialog({ trigger }: { trigger: ReactElement }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="gap-5 max-sm:top-auto max-sm:bottom-0 max-sm:max-w-full max-sm:translate-y-0 max-sm:rounded-b-none max-sm:pb-[max(1rem,env(safe-area-inset-bottom))] sm:max-w-md max-sm:data-open:slide-in-from-bottom-10 max-sm:data-open:zoom-in-100 max-sm:data-closed:slide-out-to-bottom-10 max-sm:data-closed:zoom-out-100">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold tracking-tight">Nouvel admin</DialogTitle>
          <DialogDescription>
            Il aura accès à toute la console. Transmettez-lui le mot de passe, il pourra le changer.
          </DialogDescription>
        </DialogHeader>
        <AdminForm onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function AdminForm({ onDone }: { onDone: () => void }) {
  const createAdmin = useCreateAdmin();
  const form = useForm({ resolver, defaultValues: EMPTY });

  const onSubmit = form.handleSubmit((input) =>
    createAdmin.mutate(input, {
      onSuccess: (admin) => {
        toast.success("Admin ajouté", { description: `${admin.firstName} ${admin.lastName}` });
        onDone();
      },
      onError: (error) => {
        if (isApiError(error, 409)) {
          form.setError("email", { message: "Adresse déjà utilisée" }, { shouldFocus: true });
        }
      },
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <FieldGroup>
        {FIELDS.map(({ name, label, type, autoComplete, mono }) => (
          <Controller
            key={name}
            name={name}
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`admin-${name}`}>{label}</FieldLabel>
                <Input
                  {...field}
                  id={`admin-${name}`}
                  type={type}
                  autoComplete={autoComplete}
                  className={mono ? "font-mono" : undefined}
                  aria-invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        ))}
        {createAdmin.isError && !isApiError(createAdmin.error, 409) && (
          <FieldError>{getErrorMessage(createAdmin.error)}</FieldError>
        )}
      </FieldGroup>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" size="lg" />}>Annuler</DialogClose>
        <Button type="submit" size="lg" disabled={createAdmin.isPending}>
          {createAdmin.isPending ? "Création…" : "Ajouter"}
        </Button>
      </DialogFooter>
    </form>
  );
}
