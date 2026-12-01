import { Effect, Schema } from "effect";

// Only same-site paths: `?redirect=https://evil.example` must not survive a
// sign-in. `//host` and `/\host` are protocol-relative URLs in browsers.
const relativePath = Schema.String.check(Schema.isPattern(/^\/(?![/\\])/));

export const authSearchSchema = Schema.toStandardSchemaV1(
  Schema.Struct({
    // An invalid value is dropped instead of failing the route.
    redirect: Schema.optionalKey(relativePath.pipe(Schema.catchDecoding(() => Effect.succeedNone))),
  }),
);
