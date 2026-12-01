import { Schema } from "effect";

// Mirror of the API's GetBusinessDto.
export const businessSchema = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  description: Schema.String,
});

export const businessListSchema = Schema.Array(businessSchema);

// Same rules as the API's CreateBusinessDto (Business.fields).
export const businessFormSchema = Schema.Struct({
  name: Schema.Trim.check(
    Schema.isMinLength(1, { message: "Nom requis" }),
    Schema.isMaxLength(255, { message: "255 caractères maximum" }),
  ),
  description: Schema.Trim.check(
    Schema.isMinLength(1, { message: "Description requise" }),
    Schema.isMaxLength(1024, { message: "1 024 caractères maximum" }),
  ),
});
