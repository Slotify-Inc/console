import { api } from "@/lib/api/client";
import { removalSchema } from "@/lib/api/removal.schema";

export const deleteService = (businessId: string, id: string) =>
  api.delete(`/businesses/${encodeURIComponent(businessId)}/services/${encodeURIComponent(id)}`, {
    schema: removalSchema,
  });
