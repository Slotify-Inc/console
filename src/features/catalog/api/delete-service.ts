import { api } from "@/lib/api/client";

export const deleteService = (businessId: string, id: string) =>
  api.delete(`/businesses/${encodeURIComponent(businessId)}/services/${encodeURIComponent(id)}`);
