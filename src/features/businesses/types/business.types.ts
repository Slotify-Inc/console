import type {
  businessFormSchema,
  businessSchema,
} from "@/features/businesses/schemas/business.schema";

export type Business = typeof businessSchema.Type;

export type BusinessInput = typeof businessFormSchema.Type;
