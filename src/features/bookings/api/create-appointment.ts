import { bookingSchema } from "@/features/bookings/schemas/booking.schema";
import type { AppointmentInput } from "@/features/bookings/types/booking.types";
import { api } from "@/lib/api/client";

export const createAppointment = (businessId: string, input: AppointmentInput) =>
  api.post(`/businesses/${encodeURIComponent(businessId)}/bookings/appointments`, {
    schema: bookingSchema,
    body: input,
  });
