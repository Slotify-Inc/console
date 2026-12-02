import { api } from "@/lib/api/client";

export const deleteBooking = (businessId: string, id: string) =>
  api.delete(`/businesses/${encodeURIComponent(businessId)}/bookings/${encodeURIComponent(id)}`);
