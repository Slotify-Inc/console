import { api } from "@/lib/api/client";

export const deleteAdmin = (id: string) => api.delete(`/users/admins/${id}`);
