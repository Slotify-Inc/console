import { closuresSchema } from "@/features/accounting/schemas/accounting.schema";
import { api } from "@/lib/api/client";

export const getClosures = (businessId: string, signal?: AbortSignal) =>
  api.get(`/businesses/${encodeURIComponent(businessId)}/closures`, {
    schema: closuresSchema,
    signal,
  });
