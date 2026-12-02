import { serviceCategorySchema } from "@/features/catalog/schemas/catalog.schema";
import type { CategoryInput } from "@/features/catalog/types/catalog.types";
import { api } from "@/lib/api/client";

export const createCategory = (businessId: string, input: CategoryInput) =>
  api.post(`/businesses/${encodeURIComponent(businessId)}/categories`, {
    schema: serviceCategorySchema,
    body: input,
  });
