import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Schema } from "effect";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useChangePassword } from "@/features/account/hooks/use-change-password";
import { passwordFormSchema } from "@/features/account/schemas/account.schema";
import type { PasswordInput } from "@/features/account/types/account.types";
import { getErrorMessage, isApiError } from "@/lib/api/api-error";

const resolver = standardSchemaResolver(Schema.toStandardSchemaV1(passwordFormSchema));

const EMPTY: PasswordInput = { currentPassword: "", newPassword: "", confirmation: "" };

const FIELDS = [
  { name: "currentPassword", label: "Mot de passe actuel", autoComplete: "current-password" },
  { name: "newPassword", label: "Nouveau mot de passe", autoComplete: "new-password" },
  { name: "confirmation", label: "Confirmation", autoComplete: "new-password" },
] as const;

export function PasswordForm() {
  const changePassword = useChangePassword();
  const form = useForm({ resolver, defaultValues: EMPTY });

  const onSubmit = form.handleSubmit((input) =>
    changePassword.mutate(input, {
      onSuccess: () => {
        toast.success("Mot de passe modifié");
        form.reset(EMPTY);
      },
      onError: (error) => {
        if (isApiError(error, 403)) {
          form.setError(
            "currentPassword",
            { message: "Mot de passe incorrect" },
            { shouldFocus: true },
          );
        }
      },
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <FieldGroup className="grid gap-4 sm:grid-cols-3">
        {FIELDS.map(({ name, label, autoComplete }) => (
          <Controller
            key={name}
            name={name}
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`account-${name}`}>{label}</FieldLabel>
                <Input
                  {...field}
                  id={`account-${name}`}
                  type="password"
                  autoComplete={autoComplete}
                  maxLength={128}
                  aria-invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        ))}
      </FieldGroup>
      {changePassword.isError && !isApiError(changePassword.error, 403) && (
        <FieldError>{getErrorMessage(changePassword.error)}</FieldError>
      )}
      <Button
        type="submit"
        variant="outline"
        className="self-end"
        disabled={changePassword.isPending}
      >
        {changePassword.isPending ? "Enregistrement…" : "Modifier le mot de passe"}
      </Button>
    </form>
  );
}
