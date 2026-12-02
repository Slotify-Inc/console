import { api } from "@/lib/api/client";

export const orderCategories = (businessId: string, ids: readonly string[]) =>
  api.put(`/businesses/${encodeURIComponent(businessId)}/categories/order`, { body: { ids } });
