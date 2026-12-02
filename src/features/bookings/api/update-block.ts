import { bookingSchema } from "@/features/bookings/schemas/booking.schema";
import type { BlockInput } from "@/features/bookings/types/booking.types";
import { api } from "@/lib/api/client";

export const updateBlock = (businessId: string, bookingId: string, input: BlockInput) =>
  api.put(
    `/businesses/${encodeURIComponent(businessId)}/bookings/blocks/${encodeURIComponent(bookingId)}`,
    { schema: bookingSchema, body: input },
  );
