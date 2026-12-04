import { Schema } from "effect";
import { businessSchema } from "@/features/businesses/schemas/business.schema";

export const EMPLOYEE_COLORS = [
  "#6e4bff",
  "#e5484d",
  "#f76b15",
  "#ffc53d",
  "#46a758",
  "#12a594",
  "#0090ff",
  "#d6409f",
  "#8e4ec6",
  "#8d8d86",
];

export const employeeSchema = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  color: Schema.String,
  active: Schema.Boolean,
  openingHours: Schema.NullOr(businessSchema.fields.openingHours),
  serviceIds: Schema.Array(Schema.String),
  archived: Schema.Boolean,
});

export const employeeListSchema = Schema.Array(employeeSchema);

export const employeeFormSchema = Schema.Struct({
  name: Schema.Trim.check(
    Schema.isMinLength(1, { message: "Nom requis" }),
    Schema.isMaxLength(100, { message: "100 caractères maximum" }),
  ),
  color: Schema.String.check(Schema.isPattern(/^#[0-9a-f]{6}$/, { message: "Couleur invalide" })),
  active: Schema.Boolean,
  serviceIds: Schema.Array(Schema.String),
});
