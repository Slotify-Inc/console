import { bookingSchema } from "@/features/bookings/schemas/booking.schema";
import type { BlockInput } from "@/features/bookings/types/booking.types";
import { api } from "@/lib/api/client";

export const createBlock = (businessId: string, input: BlockInput) =>
  api.post(`/businesses/${encodeURIComponent(businessId)}/bookings/blocks`, {
    schema: bookingSchema,
    body: input,
  });
