import type {
  appointmentFormSchema,
  blockFormSchema,
  bookingSchema,
  paymentMethodSchema,
} from "@/features/bookings/schemas/booking.schema";

export type Booking = typeof bookingSchema.Type;

export type PaymentMethod = typeof paymentMethodSchema.Type;

export type PaymentInput = { amountCents: number; method: PaymentMethod };

export type AppointmentFormValues = typeof appointmentFormSchema.Type;

export type BlockFormValues = typeof blockFormSchema.Type;

export type AppointmentInput = {
  serviceId: string;
  employeeId?: string;
  date: string;
  time: string;
  customerId?: string;
  customerName: string;
  customerPhone?: string;
  note?: string;
};

export type BlockInput = {
  employeeId: string;
  date: string;
  endDate?: string;
  start?: string;
  end?: string;
  note?: string;
};

export type BookingDraft = {
  employeeId: string;
  date: string;
  time: string;
  endDate?: string;
  endTime?: string;
  booking?: Booking;
};
