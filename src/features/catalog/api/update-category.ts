import { serviceCategorySchema } from "@/features/catalog/schemas/catalog.schema";
import type { CategoryInput } from "@/features/catalog/types/catalog.types";
import { api } from "@/lib/api/client";

export const updateCategory = (businessId: string, id: string, input: CategoryInput) =>
  api.patch(`/businesses/${encodeURIComponent(businessId)}/categories/${encodeURIComponent(id)}`, {
    schema: serviceCategorySchema,
    body: input,
  });
