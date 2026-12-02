import { businessSchema } from "@/features/businesses/schemas/business.schema";
import type { BusinessSettings } from "@/features/businesses/types/business.types";
import { api } from "@/lib/api/client";

export const updateBusinessSettings = (id: string, settings: BusinessSettings) =>
  api.put(`/businesses/${encodeURIComponent(id)}/settings`, {
    schema: businessSchema,
    body: settings,
  });
