import type {
  accountingSchema,
  closureSchema,
  closuresSchema,
} from "@/features/accounting/schemas/accounting.schema";

export type Accounting = typeof accountingSchema.Type;

export type MonthRevenue = Accounting["months"][number];

export type Closure = typeof closureSchema.Type;

export type ClosureTotals = (typeof closuresSchema.Type)["pending"];
