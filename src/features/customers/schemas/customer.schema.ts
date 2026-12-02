import { Schema } from "effect";
import { appointmentFormSchema } from "@/features/bookings/schemas/booking.schema";

export const customerSchema = Schema.Struct({
  key: Schema.String,
  userId: Schema.NullOr(Schema.String),
  name: Schema.String,
  phone: Schema.NullOr(Schema.String),
  email: Schema.NullOr(Schema.String),
  appointmentCount: Schema.Number,
  lastAppointmentAt: Schema.NullOr(Schema.String),
  nextAppointmentAt: Schema.NullOr(Schema.String),
});

export const customerPageSchema = Schema.Struct({
  items: Schema.Array(customerSchema),
  total: Schema.Number,
});

export const customerFormSchema = Schema.Struct({
  customerName: appointmentFormSchema.fields.customerName,
  customerPhone: appointmentFormSchema.fields.customerPhone,
});

export const CUSTOMERS_PAGE_SIZE = 20;
