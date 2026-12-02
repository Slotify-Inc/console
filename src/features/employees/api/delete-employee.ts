import { api } from "@/lib/api/client";

export const deleteEmployee = (businessId: string, id: string) =>
  api.delete(`/businesses/${encodeURIComponent(businessId)}/employees/${encodeURIComponent(id)}`);
