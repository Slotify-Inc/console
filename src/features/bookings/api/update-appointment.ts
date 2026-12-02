import { bookingSchema } from "@/features/bookings/schemas/booking.schema";
import type { AppointmentInput } from "@/features/bookings/types/booking.types";
import { api } from "@/lib/api/client";

export const updateAppointment = (
  businessId: string,
  bookingId: string,
  input: AppointmentInput & { employeeId: string },
) =>
  api.put(
    `/businesses/${encodeURIComponent(businessId)}/bookings/appointments/${encodeURIComponent(bookingId)}`,
    { schema: bookingSchema, body: input },
  );
