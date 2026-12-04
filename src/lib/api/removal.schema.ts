import { Schema } from "effect";

export const removalSchema = Schema.Struct({
  outcome: Schema.Literals(["deleted", "archived"]),
});
