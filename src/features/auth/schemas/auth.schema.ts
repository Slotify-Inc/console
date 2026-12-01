import { Schema } from "effect";

// Mirrors of the API DTOs: GetUserDto, AccessToken, AuthDto.
export const userSchema = Schema.Struct({
  id: Schema.String,
  email: Schema.String,
  firstName: Schema.String,
  lastName: Schema.String,
  phoneNumber: Schema.String,
  role: Schema.Literals(["user", "admin"]),
  createdAt: Schema.String,
});

export const authSchema = Schema.Struct({
  user: userSchema,
  token: Schema.Struct({
    accessToken: Schema.String,
    tokenType: Schema.Literal("Bearer"),
    expiresIn: Schema.Finite,
  }),
});

// Same rules as the API's Email; the password is only checked by the API.
export const loginFormSchema = Schema.Struct({
  email: Schema.Trim.check(
    Schema.isPattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
      message: "Adresse e-mail invalide",
    }),
    Schema.isMaxLength(255, { message: "255 caractères maximum" }),
  ),
  password: Schema.String.check(Schema.isMinLength(1, { message: "Mot de passe requis" })),
});
