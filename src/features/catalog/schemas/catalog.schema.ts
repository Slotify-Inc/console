import { Schema } from "effect";

export const serviceSchema = Schema.Struct({
  id: Schema.String,
  categoryId: Schema.NullOr(Schema.String),
  name: Schema.String,
  description: Schema.String,
  durationMinutes: Schema.Number,
  priceCents: Schema.Number,
  visible: Schema.Boolean,
  bookable: Schema.Boolean,
});

export const serviceCategorySchema = Schema.Struct({ id: Schema.String, name: Schema.String });

export const catalogSchema = Schema.Struct({
  categories: Schema.Array(
    Schema.Struct({ ...serviceCategorySchema.fields, services: Schema.Array(serviceSchema) }),
  ),
  uncategorized: Schema.Array(serviceSchema),
  archived: Schema.Array(serviceSchema),
});

const nameSchema = Schema.Trim.check(
  Schema.isMinLength(1, { message: "Nom requis" }),
  Schema.isMaxLength(100, { message: "100 caractères maximum" }),
);

export const categoryFormSchema = Schema.Struct({ name: nameSchema });

export const PRICE_PATTERN = /^\d{1,5}([.,]\d{1,2})?$/;

export const serviceFormSchema = Schema.Struct({
  name: nameSchema,
  categoryId: Schema.NullOr(Schema.String),
  durationMinutes: Schema.Number,
  price: Schema.Trim.check(
    Schema.isPattern(PRICE_PATTERN, { message: "Prix invalide, par exemple 45 ou 45,50" }),
  ),
  description: Schema.Trim.check(Schema.isMaxLength(500, { message: "500 caractères maximum" })),
  visible: Schema.Boolean,
  bookable: Schema.Boolean,
});
