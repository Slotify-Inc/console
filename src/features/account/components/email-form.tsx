import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Schema } from "effect";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useChangeEmail } from "@/features/account/hooks/use-change-email";
import { emailFormSchema } from "@/features/account/schemas/account.schema";
import type { User } from "@/features/auth/types/auth.types";
import { getErrorMessage, isApiError } from "@/lib/api/api-error";

const resolver = standardSchemaResolver(Schema.toStandardSchemaV1(emailFormSchema));

export function EmailForm({ user }: { user: User }) {
  const changeEmail = useChangeEmail();
  const form = useForm({ resolver, defaultValues: { email: user.email, currentPassword: "" } });

  const onSubmit = form.handleSubmit((input) =>
    changeEmail.mutate(input, {
      onSuccess: (updated) => {
        toast.success("Adresse e-mail modifiée", { description: updated.email });
        form.reset({ email: updated.email, currentPassword: "" });
      },
      onError: (error) => {
        if (isApiError(error, 403)) {
          form.setError(
            "currentPassword",
            { message: "Mot de passe incorrect" },
            { shouldFocus: true },
          );
        } else if (isApiError(error, 409)) {
          form.setError("email", { message: "Adresse déjà utilisée" }, { shouldFocus: true });
        }
      },
    }),
  );

  const handled = isApiError(changeEmail.error, 403) || isApiError(changeEmail.error, 409);

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <FieldGroup className="grid gap-4 sm:grid-cols-2">
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="account-email">Nouvelle adresse</FieldLabel>
              <Input
                {...field}
                id="account-email"
                type="email"
                autoComplete="email"
                maxLength={255}
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="currentPassword"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="account-email-password">Mot de passe actuel</FieldLabel>
              <Input
                {...field}
                id="account-email-password"
                type="password"
                autoComplete="current-password"
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      </FieldGroup>
      {changeEmail.isError && !handled && (
        <FieldError>{getErrorMessage(changeEmail.error)}</FieldError>
      )}
      <Button type="submit" variant="outline" className="self-end" disabled={changeEmail.isPending}>
        {changeEmail.isPending ? "Enregistrement…" : "Modifier l’adresse"}
      </Button>
    </form>
  );
}
