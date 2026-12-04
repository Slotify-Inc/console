import { ChevronRightIcon } from "lucide-react";
import type { BookingSummary } from "@/features/bookings/components/booking-details-dialog";
import type { Booking } from "@/features/bookings/types/booking.types";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { formatPrice } from "@/lib/utils/format";

type UnpaidListProps = {
  unpaid: readonly Booking[];
  unpaidCount: number;
  summarize: (booking: Booking) => BookingSummary;
  onSelect: (summary: BookingSummary) => void;
};

export function UnpaidList({ unpaid, unpaidCount, summarize, onSelect }: UnpaidListProps) {
  return (
    <DashboardCard
      title="À encaisser"
      description={
        unpaidCount > unpaid.length
          ? `Les ${unpaid.length} plus récents sur ${unpaidCount} rendez-vous passés non encaissés`
          : "Rendez-vous passés non encaissés"
      }
    >
      {unpaid.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Tous les rendez-vous passés sont encaissés.
        </p>
      ) : (
        <ul className="-mx-2 flex flex-col">
          {unpaid.map((booking) => {
            const summary = summarize(booking);
            return (
              <li key={booking.id}>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:bg-muted"
                  onClick={() => onSelect(summary)}
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium">{summary.title}</span>
                    <span className="truncate text-xs text-muted-foreground first-letter:uppercase">
                      {summary.when} · {summary.employeeName}
                    </span>
                  </span>
                  {summary.servicePriceCents !== undefined && (
                    <span className="shrink-0 font-mono text-muted-foreground tabular-nums">
                      {formatPrice(summary.servicePriceCents)}
                    </span>
                  )}
                  <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardCard>
  );
}
