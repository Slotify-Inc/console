import { businessSchema } from "@/features/businesses/schemas/business.schema";
import type { BusinessInput } from "@/features/businesses/types/business.types";
import { api } from "@/lib/api/client";

export const updateBusiness = ({ id, ...input }: Partial<BusinessInput> & { id: string }) =>
  api.patch(`/businesses/${encodeURIComponent(id)}`, {
    schema: businessSchema,
    body: input,
  });
