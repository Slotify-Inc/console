import { Effect, Schema } from "effect";

export const dashboardSearchSchema = Schema.toStandardSchemaV1(
  Schema.Struct({
    business: Schema.optionalKey(
      Schema.String.pipe(Schema.catchDecoding(() => Effect.succeedNone)),
    ),
  }),
);
