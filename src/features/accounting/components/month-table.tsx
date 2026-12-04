import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { monthName } from "@/features/accounting/components/revenue-chart";
import type { MonthRevenue } from "@/features/accounting/types/accounting.types";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { formatPrice } from "@/lib/utils/format";

const COLUMNS = [
  { key: "revenueCents", label: "Chiffre d’affaires", price: true },
  { key: "cashCents", label: "Espèces", price: true },
  { key: "cardCents", label: "Carte", price: true },
  { key: "checkCents", label: "Chèque", price: true },
  { key: "paidCount", label: "Encaissés", price: false },
  { key: "appointmentCount", label: "Rendez-vous", price: false },
  { key: "previousRevenueCents", label: "Année précédente", price: true },
] as const;

type MonthTableProps = {
  months: readonly MonthRevenue[];
  total: MonthRevenue;
};

export function MonthTable({ months, total }: MonthTableProps) {
  const cells = (row: MonthRevenue) =>
    COLUMNS.map((column) => (
      <TableCell key={column.key} className="px-4 text-right font-mono tabular-nums">
        {column.price ? formatPrice(row[column.key]) : row[column.key]}
      </TableCell>
    ));
  return (
    <DashboardCard title="Détail mois par mois">
      <div className="-mx-4 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="sticky left-0 z-10 bg-card px-4 text-muted-foreground">
                Mois
              </TableHead>
              {COLUMNS.map((column) => (
                <TableHead key={column.key} className="px-4 text-right text-muted-foreground">
                  {column.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {months.map((month) => (
              <TableRow key={month.month}>
                <TableCell className="sticky left-0 z-10 bg-card px-4 transition-colors first-letter:uppercase in-[tr:hover]:bg-[color-mix(in_oklab,var(--muted)_50%,var(--card))]">
                  {monthName(month.month, "long")}
                </TableCell>
                {cells(month)}
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell className="sticky left-0 z-10 bg-[color-mix(in_oklab,var(--muted)_50%,var(--card))] px-4 font-medium">
                Total
              </TableCell>
              {cells(total)}
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </DashboardCard>
  );
}
