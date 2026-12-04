import { cn } from "cn";
import { LockIcon, PrinterIcon } from "lucide-react";
import { useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldError } from "@/components/ui/field";
import { METHODS } from "@/features/accounting/components/payment-split";
import { useCloseRegister } from "@/features/accounting/hooks/use-close-register";
import { useClosures } from "@/features/accounting/hooks/use-closures";
import type { Closure, ClosureTotals } from "@/features/accounting/types/accounting.types";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { getErrorMessage } from "@/lib/api/api-error";
import { formatPrice } from "@/lib/utils/format";

type RegisterClosureProps = {
  businessId: string;
  businessName: string;
  timezone: string;
};

export function RegisterClosure({ businessId, businessName, timezone }: RegisterClosureProps) {
  const { data } = useClosures(businessId);
  const close = useCloseRegister(businessId);
  const [shown, setShown] = useState<Closure | "pending">();
  const format = (iso: string) =>
    new Intl.DateTimeFormat("fr-FR", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: timezone,
    }).format(new Date(iso));
  const last = data.closures[0];

  return (
    <DashboardCard
      title="Clôture de caisse"
      description={
        last ? `Depuis le Z n°${last.number} du ${format(last.closedAt)}` : "Aucun Z pour l’instant"
      }
      action={
        <Button variant="outline" onClick={() => setShown("pending")}>
          <LockIcon data-icon="inline-start" />
          Clôturer
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <span className="font-mono text-2xl font-semibold tabular-nums">
            {formatPrice(data.pending.revenueCents)}
          </span>
          <span className="text-sm text-muted-foreground">
            {data.pending.paidCount} encaissement{data.pending.paidCount > 1 ? "s" : ""} à clôturer
          </span>
        </div>
        {data.closures.length > 0 && (
          <ul className="-mx-2 flex max-h-56 flex-col overflow-y-auto border-t pt-2 text-sm">
            {data.closures.map((closure) => (
              <li key={closure.id}>
                <button
                  type="button"
                  className="flex w-full items-baseline justify-between gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-muted"
                  onClick={() => setShown(closure)}
                >
                  <span>
                    <span className="font-mono tabular-nums">Z n°{closure.number}</span>
                    <span className="text-muted-foreground"> · {format(closure.closedAt)}</span>
                  </span>
                  <span className="font-mono tabular-nums">
                    {formatPrice(closure.revenueCents)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Dialog
        open={shown !== undefined}
        onOpenChange={(open) => {
          if (open) return;
          setShown(undefined);
          close.reset();
        }}
      >
        <DialogContent className="sm:max-w-sm">
          {shown === "pending" ? (
            <>
              <DialogHeader>
                <DialogTitle>Clôturer la caisse ?</DialogTitle>
                <DialogDescription>
                  Un Z numéroté est créé. Les encaissements qu’il contient ne pourront plus être
                  modifiés ni annulés.
                </DialogDescription>
              </DialogHeader>
              <Ticket totals={data.pending} format={format} />
              {close.error && <FieldError>{getErrorMessage(close.error)}</FieldError>}
              <DialogFooter>
                <DialogClose render={<Button variant="outline" size="lg" />}>Annuler</DialogClose>
                <Button
                  size="lg"
                  disabled={close.isPending}
                  onClick={() =>
                    close.mutate(undefined, {
                      onSuccess: (closure) => {
                        setShown(closure);
                        toast.success(`Z n°${closure.number} clôturé`, {
                          description: formatPrice(closure.revenueCents),
                        });
                      },
                    })
                  }
                >
                  {close.isPending ? "Clôture…" : "Clôturer définitivement"}
                </Button>
              </DialogFooter>
            </>
          ) : (
            shown && (
              <>
                <DialogHeader>
                  <DialogTitle className="font-mono tabular-nums">Z n°{shown.number}</DialogTitle>
                  <DialogDescription>{businessName}</DialogDescription>
                </DialogHeader>
                <Ticket totals={shown} closedAt={shown.closedAt} format={format} />
                <DialogFooter>
                  <DialogClose render={<Button variant="outline" size="lg" />}>Fermer</DialogClose>
                  <Button size="lg" onClick={() => window.print()}>
                    <PrinterIcon data-icon="inline-start" />
                    Imprimer
                  </Button>
                </DialogFooter>
                {createPortal(
                  <div data-print className="hidden p-8 text-black print:block">
                    <p className="text-lg font-semibold">{businessName}</p>
                    <p className="mb-4 font-mono text-lg tabular-nums">Z n°{shown.number}</p>
                    <Ticket totals={shown} closedAt={shown.closedAt} format={format} />
                  </div>,
                  document.body,
                )}
              </>
            )
          )}
        </DialogContent>
      </Dialog>
    </DashboardCard>
  );
}

function Ticket({
  totals,
  closedAt,
  format,
}: {
  totals: ClosureTotals;
  closedAt?: string;
  format: (iso: string) => string;
}) {
  const groups: { label: string; value: string; mono?: boolean; strong?: boolean }[][] = [
    [
      { label: "Du", value: totals.openedAt ? format(totals.openedAt) : "Premier encaissement" },
      { label: "Au", value: closedAt ? format(closedAt) : "Maintenant" },
    ],
    METHODS.map((method) => ({
      label: method.label,
      value: formatPrice(totals[method.key]),
      mono: true,
    })),
    [
      { label: "Total", value: formatPrice(totals.revenueCents), mono: true, strong: true },
      { label: "Encaissements", value: String(totals.paidCount), mono: true },
    ],
  ];
  return (
    <dl className="flex flex-col divide-y text-sm">
      {groups.map((rows, index) => (
        <div key={index} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
          {rows.map((row) => (
            <div key={row.label} className="flex items-baseline justify-between gap-4">
              <dt className={row.strong ? "font-medium" : "text-muted-foreground"}>{row.label}</dt>
              <dd
                className={cn(
                  "text-right",
                  row.mono && "font-mono tabular-nums",
                  row.strong && "font-medium",
                )}
              >
                {row.value}
              </dd>
            </div>
          ))}
        </div>
      ))}
    </dl>
  );
}
