import type { accountingSchema } from "@/features/accounting/schemas/accounting.schema";

export type Accounting = typeof accountingSchema.Type;

export type MonthRevenue = Accounting["months"][number];
