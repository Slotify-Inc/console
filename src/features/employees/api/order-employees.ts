import { api } from "@/lib/api/client";

export const orderEmployees = (businessId: string, ids: readonly string[]) =>
  api.put(`/businesses/${encodeURIComponent(businessId)}/employees/order`, { body: { ids } });
