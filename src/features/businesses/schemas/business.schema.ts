import { Schema, Struct } from "effect";

const timeRangeSchema = Schema.Struct({ start: Schema.String, end: Schema.String });

export const slotIntervalSchema = Schema.Literals([5, 10, 15, 20, 30, 60]);

// Mirror of the API's GetBusinessDto.
export const businessSchema = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  description: Schema.String,
  timezone: Schema.String,
  slotInterval: slotIntervalSchema,
  openingHours: Schema.Array(Schema.Array(timeRangeSchema)),
});

export const businessLiteSchema = businessSchema.mapFields(
  Struct.pick(["id", "name", "description"]),
);

export const businessListSchema = Schema.Array(businessLiteSchema);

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
