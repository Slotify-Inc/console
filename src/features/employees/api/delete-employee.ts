import { api } from "@/lib/api/client";
import { removalSchema } from "@/lib/api/removal.schema";

export const deleteEmployee = (businessId: string, id: string) =>
  api.delete(`/businesses/${encodeURIComponent(businessId)}/employees/${encodeURIComponent(id)}`, {
    schema: removalSchema,
  });
