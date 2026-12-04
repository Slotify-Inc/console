import { serviceSchema } from "@/features/catalog/schemas/catalog.schema";
import { api } from "@/lib/api/client";

export const restoreService = (businessId: string, id: string) =>
  api.post(
    `/businesses/${encodeURIComponent(businessId)}/services/${encodeURIComponent(id)}/restore`,
    { schema: serviceSchema },
  );
