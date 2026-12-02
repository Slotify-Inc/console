import type {
  businessFormSchema,
  businessLiteSchema,
  businessSchema,
} from "@/features/businesses/schemas/business.schema";

export type Business = typeof businessSchema.Type;

export type BusinessLite = typeof businessLiteSchema.Type;

export type BusinessInput = typeof businessFormSchema.Type;

export type BusinessSettings = Pick<Business, "timezone" | "slotInterval" | "openingHours">;

export type OpeningHours = Business["openingHours"];

export type TimeRange = Business["openingHours"][number][number];
