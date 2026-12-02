import { Schema } from "effect";

const emailSchema = Schema.Trim.check(
  Schema.isPattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, { message: "Adresse e-mail invalide" }),
  Schema.isMaxLength(255, { message: "255 caractères maximum" }),
);

const currentPasswordSchema = Schema.String.check(
  Schema.isMinLength(1, { message: "Mot de passe actuel requis" }),
);

// Same rules as the API's Password.
const newPasswordSchema = Schema.String.check(
  Schema.isMinLength(8, { message: "8 caractères minimum" }),
  Schema.isMaxLength(128, { message: "128 caractères maximum" }),
);

const nameSchema = (label: string) =>
  Schema.Trim.check(
    Schema.isMinLength(1, { message: `${label} requis` }),
    Schema.isMaxLength(255, { message: "255 caractères maximum" }),
  );

export const emailFormSchema = Schema.Struct({
  email: emailSchema,
  currentPassword: currentPasswordSchema,
});

export const passwordFormSchema = Schema.Struct({
  currentPassword: currentPasswordSchema,
  newPassword: newPasswordSchema,
  confirmation: Schema.String,
}).check(
  Schema.makeFilter((input) =>
    input.newPassword === input.confirmation
      ? undefined
      : { path: ["confirmation"], issue: "Les mots de passe ne correspondent pas" },
  ),
);

const profileFields = {
  firstName: nameSchema("Prénom"),
  lastName: nameSchema("Nom"),
  email: emailSchema,
  phoneNumber: Schema.Trim.check(
    Schema.isPattern(/^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/, {
      message: "Numéro de téléphone invalide",
    }),
    Schema.isMaxLength(15, { message: "15 caractères maximum" }),
  ),
};

export const adminProfileSchema = Schema.Struct(profileFields);

export const adminFormSchema = Schema.Struct({ ...profileFields, password: newPasswordSchema });
