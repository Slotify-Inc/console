import { Schema } from "effect";

export const paymentMethodSchema = Schema.Literals(["cash", "card", "check"]);

export const bookingSchema = Schema.Struct({
  id: Schema.String,
  employeeId: Schema.String,
  kind: Schema.Literals(["appointment", "block"]),
  serviceId: Schema.NullOr(Schema.String),
  customerId: Schema.NullOr(Schema.String),
  customerName: Schema.NullOr(Schema.String),
  customerPhone: Schema.NullOr(Schema.String),
  note: Schema.String,
  startsAt: Schema.String,
  endsAt: Schema.String,
  payment: Schema.NullOr(
    Schema.Struct({
      amountCents: Schema.Number,
      method: paymentMethodSchema,
      paidAt: Schema.String,
    }),
  ),
});

export const bookingListSchema = Schema.Array(bookingSchema);

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const dateSchema = Schema.String.check(Schema.isPattern(DATE_PATTERN, { message: "Date requise" }));
const timeSchema = Schema.String.check(
  Schema.isPattern(TIME_PATTERN, { message: "Heure requise" }),
);
const noteSchema = Schema.Trim.check(
  Schema.isMaxLength(500, { message: "500 caractères maximum" }),
);

export const appointmentFormSchema = Schema.Struct({
  employeeId: Schema.String,
  serviceId: Schema.String.check(Schema.isMinLength(1, { message: "Prestation requise" })),
  date: dateSchema,
  time: timeSchema,
  customerId: Schema.String,
  customerName: Schema.Trim.check(
    Schema.isMinLength(1, { message: "Nom du client requis" }),
    Schema.isMaxLength(100, { message: "100 caractères maximum" }),
  ),
  customerPhone: Schema.Trim.check(
    Schema.isPattern(/^$|^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/, {
      message: "Numéro invalide, par exemple 06 12 34 56 78",
    }),
  ),
  note: noteSchema,
});

export const blockFormSchema = Schema.Struct({
  employeeId: Schema.String.check(Schema.isMinLength(1, { message: "Collaborateur requis" })),
  date: dateSchema,
  endDate: dateSchema,
  start: timeSchema,
  end: timeSchema,
  note: noteSchema,
});
