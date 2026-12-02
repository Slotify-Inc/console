import type {
  catalogSchema,
  categoryFormSchema,
  serviceCategorySchema,
  serviceFormSchema,
  serviceSchema,
} from "@/features/catalog/schemas/catalog.schema";

export type Catalog = typeof catalogSchema.Type;

export type CatalogSection = Catalog["categories"][number];

export type Service = typeof serviceSchema.Type;

export type ServiceCategory = typeof serviceCategorySchema.Type;

export type CategoryInput = typeof categoryFormSchema.Type;

export type ServiceFormValues = typeof serviceFormSchema.Encoded;

export type ServiceInput = Omit<Service, "id">;
