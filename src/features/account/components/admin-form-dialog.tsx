import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Schema } from "effect";
import { Controller, useForm } from "react-hook-form";
import type { ControllerFieldState } from "react-hook-form";
import type { ComponentProps } from "react";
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
import { useCreateAdmin } from "@/features/account/hooks/use-create-admin";
import { useUpdateAdmin } from "@/features/account/hooks/use-update-admin";
import { adminFormSchema, adminProfileSchema } from "@/features/account/schemas/account.schema";
import type { User } from "@/features/auth/types/auth.types";
import { getErrorMessage, isApiError } from "@/lib/api/api-error";

const createResolver = standardSchemaResolver(Schema.toStandardSchemaV1(adminFormSchema));
const updateResolver = standardSchemaResolver(Schema.toStandardSchemaV1(adminProfileSchema));

type FieldDef<Name extends string = string> = {
  name: Name;
  label: string;
  type: string;
  autoComplete: string;
  mono?: boolean;
};

const PROFILE_FIELDS: readonly FieldDef<"firstName" | "lastName" | "email" | "phoneNumber">[] = [
  { name: "firstName", label: "Prénom", type: "text", autoComplete: "off" },
  { name: "lastName", label: "Nom", type: "text", autoComplete: "off" },
  { name: "email", label: "Adresse e-mail", type: "email", autoComplete: "off" },
  { name: "phoneNumber", label: "Téléphone", type: "tel", autoComplete: "off", mono: true },
];

const PASSWORD_FIELD: FieldDef<"password"> = {
  name: "password",
  label: "Mot de passe",
  type: "password",
  autoComplete: "new-password",
};

export type AdminDialogState = { admin?: User };

type AdminFormDialogProps = {
  state: AdminDialogState | null;
  onOpenChange: (open: boolean) => void;
};

export function AdminFormDialog({ state, onOpenChange }: AdminFormDialogProps) {
  const admin = state?.admin;
  const close = () => onOpenChange(false);

  return (
    <Dialog open={state !== null} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 max-sm:top-auto max-sm:bottom-0 max-sm:max-w-full max-sm:translate-y-0 max-sm:rounded-b-none max-sm:pb-[max(1rem,env(safe-area-inset-bottom))] sm:max-w-md max-sm:data-open:slide-in-from-bottom-10 max-sm:data-open:zoom-in-100 max-sm:data-closed:slide-out-to-bottom-10 max-sm:data-closed:zoom-out-100">
        {state && (
          <>
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold tracking-tight">
                {admin ? "Modifier l’admin" : "Nouvel admin"}
              </DialogTitle>
              <DialogDescription>
                {admin
                  ? "Son mot de passe ne change pas : lui seul peut le modifier."
                  : "Il aura accès à toute la console. Transmettez-lui le mot de passe, il pourra le changer."}
              </DialogDescription>
            </DialogHeader>
            {admin ? (
              <UpdateAdminForm key={admin.id} admin={admin} onDone={close} />
            ) : (
              <CreateAdminForm onDone={close} />
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function CreateAdminForm({ onDone }: { onDone: () => void }) {
  const createAdmin = useCreateAdmin();
  const form = useForm({
    resolver: createResolver,
    defaultValues: { firstName: "", lastName: "", email: "", phoneNumber: "", password: "" },
  });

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
        {[...PROFILE_FIELDS, PASSWORD_FIELD].map((def) => (
          <Controller
            key={def.name}
            name={def.name}
            control={form.control}
            render={(props) => <AdminField def={def} {...props} />}
          />
        ))}
        {createAdmin.isError && !isApiError(createAdmin.error, 409) && (
          <FieldError>{getErrorMessage(createAdmin.error)}</FieldError>
        )}
      </FieldGroup>
      <FormFooter pending={createAdmin.isPending} label="Ajouter" />
    </form>
  );
}

function UpdateAdminForm({ admin, onDone }: { admin: User; onDone: () => void }) {
  const updateAdmin = useUpdateAdmin(admin.id);
  const form = useForm({
    resolver: updateResolver,
    defaultValues: {
      firstName: admin.firstName,
      lastName: admin.lastName,
      email: admin.email,
      phoneNumber: admin.phoneNumber,
    },
  });

  const onSubmit = form.handleSubmit((input) =>
    updateAdmin.mutate(input, {
      onSuccess: (updated) => {
        toast.success("Admin modifié", { description: `${updated.firstName} ${updated.lastName}` });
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
        {PROFILE_FIELDS.map((def) => (
          <Controller
            key={def.name}
            name={def.name}
            control={form.control}
            render={(props) => <AdminField def={def} {...props} />}
          />
        ))}
        {updateAdmin.isError && !isApiError(updateAdmin.error, 409) && (
          <FieldError>{getErrorMessage(updateAdmin.error)}</FieldError>
        )}
      </FieldGroup>
      <FormFooter pending={updateAdmin.isPending} label="Enregistrer" />
    </form>
  );
}

type AdminFieldProps = {
  def: FieldDef;
  field: ComponentProps<"input">;
  fieldState: ControllerFieldState;
};

function AdminField({ def, field, fieldState }: AdminFieldProps) {
  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={`admin-${def.name}`}>{def.label}</FieldLabel>
      <Input
        {...field}
        id={`admin-${def.name}`}
        type={def.type}
        autoComplete={def.autoComplete}
        className={def.mono ? "font-mono" : undefined}
        aria-invalid={fieldState.invalid}
      />
      <FieldError errors={[fieldState.error]} />
    </Field>
  );
}

function FormFooter({ pending, label }: { pending: boolean; label: string }) {
  return (
    <DialogFooter>
      <DialogClose render={<Button variant="outline" size="lg" />}>Annuler</DialogClose>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Enregistrement…" : label}
      </Button>
    </DialogFooter>
  );
}
