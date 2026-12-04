import { Effect, Schema } from "effect";
import { bookingSchema } from "@/features/bookings/schemas/booking.schema";

const share = {
  revenueCents: Schema.Number,
  paidCount: Schema.Number,
};

export const accountingSchema = Schema.Struct({
  year: Schema.Number,
  months: Schema.Array(
    Schema.Struct({
      month: Schema.Number,
      revenueCents: Schema.Number,
      cashCents: Schema.Number,
      cardCents: Schema.Number,
      checkCents: Schema.Number,
      paidCount: Schema.Number,
      appointmentCount: Schema.Number,
      previousRevenueCents: Schema.Number,
    }),
  ),
  byEmployee: Schema.Array(Schema.Struct({ employeeId: Schema.String, ...share })),
  byService: Schema.Array(Schema.Struct({ serviceId: Schema.NullOr(Schema.String), ...share })),
  unpaidCount: Schema.Number,
  unpaid: Schema.Array(bookingSchema),
});

const totals = {
  openedAt: Schema.NullOr(Schema.String),
  revenueCents: Schema.Number,
  cashCents: Schema.Number,
  cardCents: Schema.Number,
  checkCents: Schema.Number,
  paidCount: Schema.Number,
};

export const closureSchema = Schema.Struct({
  id: Schema.String,
  number: Schema.Number,
  closedAt: Schema.String,
  ...totals,
});

export const closuresSchema = Schema.Struct({
  pending: Schema.Struct(totals),
  closures: Schema.Array(closureSchema),
});

const optional = <S extends Schema.Top>(schema: S) =>
  Schema.optionalKey(schema.pipe(Schema.catchDecoding(() => Effect.succeedNone)));

export const accountingSearchSchema = Schema.toStandardSchemaV1(
  Schema.Struct({
    business: optional(Schema.String),
    year: optional(Schema.Int.check(Schema.isBetween({ minimum: 2000, maximum: 2100 }))),
  }),
);
