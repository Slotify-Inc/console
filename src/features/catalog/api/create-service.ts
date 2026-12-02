import { serviceSchema } from "@/features/catalog/schemas/catalog.schema";
import type { ServiceInput } from "@/features/catalog/types/catalog.types";
import { api } from "@/lib/api/client";

export const createService = (businessId: string, input: ServiceInput) =>
  api.post(`/businesses/${encodeURIComponent(businessId)}/services`, {
    schema: serviceSchema,
    body: input,
  });
