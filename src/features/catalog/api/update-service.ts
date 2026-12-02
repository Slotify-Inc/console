import { serviceSchema } from "@/features/catalog/schemas/catalog.schema";
import type { ServiceInput } from "@/features/catalog/types/catalog.types";
import { api } from "@/lib/api/client";

export const updateService = (businessId: string, id: string, input: Partial<ServiceInput>) =>
  api.patch(`/businesses/${encodeURIComponent(businessId)}/services/${encodeURIComponent(id)}`, {
    schema: serviceSchema,
    body: input,
  });
