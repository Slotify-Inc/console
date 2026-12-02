import { bookingListSchema } from "@/features/bookings/schemas/booking.schema";
import { api } from "@/lib/api/client";

export const getBookings = (businessId: string, from: string, to: string, signal?: AbortSignal) =>
  api.get(
    `/businesses/${encodeURIComponent(businessId)}/bookings?${new URLSearchParams({ from, to })}`,
    { schema: bookingListSchema, signal },
  );
