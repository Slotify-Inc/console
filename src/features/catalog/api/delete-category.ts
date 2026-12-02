import { api } from "@/lib/api/client";

export const deleteCategory = (businessId: string, id: string) =>
  api.delete(`/businesses/${encodeURIComponent(businessId)}/categories/${encodeURIComponent(id)}`);
