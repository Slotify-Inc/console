import { Effect, Schema } from "effect";

export const BUSINESS_TABS = ["horaires", "prestations", "equipe", "parametres"] as const;

export const businessSearchSchema = Schema.toStandardSchemaV1(
  Schema.Struct({
    tab: Schema.optionalKey(
      Schema.Literals(BUSINESS_TABS).pipe(Schema.catchDecoding(() => Effect.succeedNone)),
    ),
  }),
);

export type BusinessTab = (typeof BUSINESS_TABS)[number];
