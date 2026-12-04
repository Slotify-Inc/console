import { bookingSchema } from "@/features/bookings/schemas/booking.schema";
import type { PaymentInput } from "@/features/bookings/types/booking.types";
import { api } from "@/lib/api/client";

const paymentPath = (businessId: string, id: string) =>
  `/businesses/${encodeURIComponent(businessId)}/bookings/${encodeURIComponent(id)}/payment`;

export const payBooking = (businessId: string, id: string, input: PaymentInput) =>
  api.put(paymentPath(businessId, id), { schema: bookingSchema, body: input });

export const cancelPayment = (businessId: string, id: string) =>
  api.delete(paymentPath(businessId, id), { schema: bookingSchema });
