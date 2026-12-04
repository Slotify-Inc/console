import { api } from "@/lib/api/client";
import { removalSchema } from "@/lib/api/removal.schema";

export const deleteBusiness = (id: string) =>
  api.delete(`/businesses/${encodeURIComponent(id)}`, { schema: removalSchema });
