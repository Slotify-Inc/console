import type {
  catalogSchema,
  categoryFormSchema,
  serviceCategorySchema,
  serviceSchema,
} from "@/features/catalog/schemas/catalog.schema";

export type Catalog = typeof catalogSchema.Type;

export type CatalogSection = Catalog["categories"][number];

export type Service = typeof serviceSchema.Type;

export type ServiceCategory = typeof serviceCategorySchema.Type;

export type CategoryInput = typeof categoryFormSchema.Type;

export type ServiceInput = Omit<Service, "id">;
