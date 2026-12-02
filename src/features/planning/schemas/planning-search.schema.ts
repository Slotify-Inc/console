import { Effect, Schema } from "effect";

export const PLANNING_VIEWS = ["jour", "semaine"] as const;

const optional = <S extends Schema.Top>(schema: S) =>
  Schema.optionalKey(schema.pipe(Schema.catchDecoding(() => Effect.succeedNone)));

export const planningSearchSchema = Schema.toStandardSchemaV1(
  Schema.Struct({
    business: optional(Schema.String),
    view: optional(Schema.Literals(PLANNING_VIEWS)),
    date: optional(Schema.String.check(Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/))),
    employees: optional(Schema.Array(Schema.String)),
  }),
);

export type PlanningView = (typeof PLANNING_VIEWS)[number];
