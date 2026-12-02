import { catalogSchema } from "@/features/catalog/schemas/catalog.schema";
import { api } from "@/lib/api/client";

export const getCatalog = (businessId: string, signal?: AbortSignal) =>
  api.get(`/businesses/${encodeURIComponent(businessId)}/catalog`, {
    schema: catalogSchema,
    signal,
  });
