import { api } from "@/lib/api/client";

export const orderServices = (
  businessId: string,
  categoryId: string | null,
  ids: readonly string[],
) =>
  api.put(`/businesses/${encodeURIComponent(businessId)}/services/order`, {
    body: { categoryId, ids },
  });
