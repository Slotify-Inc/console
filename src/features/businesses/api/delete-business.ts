import { api } from "@/lib/api/client";

export const deleteBusiness = (id: string) => api.delete(`/businesses/${encodeURIComponent(id)}`);
