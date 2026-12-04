import { cn } from "cn";
import { PencilIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SHEET_DIALOG, SHEET_DIALOG_BODY } from "@/components/common/sheet-dialog";
import { useBookingPayment } from "@/features/bookings/hooks/use-booking-payment";
import { useDeleteBooking } from "@/features/bookings/hooks/use-delete-booking";
import type { Booking, PaymentMethod } from "@/features/bookings/types/booking.types";
import { PRICE_PATTERN } from "@/features/catalog/schemas/catalog.schema";
import { getErrorMessage } from "@/lib/api/api-error";
import { formatPrice, toCents, toPriceInput } from "@/lib/utils/format";

export const PAYMENT_METHODS: Record<PaymentMethod, string> = {
  cash: "Espèces",
  card: "Carte",
  check: "Chèque",
};

export type BookingSummary = {
  booking: Booking;
  title: string;
  when: string;
  employeeName: string;
  serviceName: string | undefined;
  servicePriceCents: number | undefined;
};

type BookingDetailsDialogProps = {
  businessId: string;
  summary: BookingSummary | undefined;
  onOpenChange: (open: boolean) => void;
  onEdit: (booking: Booking) => void;
};

export function BookingDetailsDialog({
  businessId,
  summary,
  onOpenChange,
  onEdit,
}: BookingDetailsDialogProps) {
  return (
    <Dialog open={summary !== undefined} onOpenChange={onOpenChange}>
      <DialogContent className={SHEET_DIALOG}>
        {summary && (
          <Details
            businessId={businessId}
            summary={summary}
            onDeleted={() => onOpenChange(false)}
            onEdit={() => onEdit(summary.booking)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function Details({
  businessId,
  summary,
  onDeleted,
  onEdit,
}: {
  businessId: string;
  summary: BookingSummary;
  onDeleted: () => void;
  onEdit: () => void;
}) {
  const { booking } = summary;
  const isAppointment = booking.kind === "appointment";
  const deleteBooking = useDeleteBooking(businessId, booking.id);
  const payment = useBookingPayment(businessId, booking.id);
  const paid = payment.isSuccess ? payment.data.payment : booking.payment;
  const canPay = isAppointment && paid === null;
  const rows = [
    { label: "Collaborateur", value: summary.employeeName },
    ...(isAppointment ? [{ label: "Prestation", value: summary.serviceName ?? "Supprimée" }] : []),
    ...(booking.customerId ? [{ label: "Compte", value: "Client inscrit" }] : []),
    ...(booking.customerPhone
      ? [{ label: "Téléphone", value: booking.customerPhone, mono: true }]
      : []),
    ...(booking.note ? [{ label: isAppointment ? "Note" : "Motif", value: booking.note }] : []),
  ];

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-lg font-semibold tracking-tight">{summary.title}</DialogTitle>
        <DialogDescription className="first-letter:uppercase">{summary.when}</DialogDescription>
      </DialogHeader>
      <div className={cn(SHEET_DIALOG_BODY, "flex flex-col gap-4")}>
        <dl className="grid grid-cols-[auto_1fr] content-start gap-x-6 gap-y-2 text-sm">
          {rows.map((row) => (
            <div key={row.label} className="contents">
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd className={row.mono ? "font-mono tabular-nums" : "break-words"}>{row.value}</dd>
            </div>
          ))}
          {isAppointment && paid && (
            <div className="contents">
              <dt className="text-muted-foreground">Encaissé</dt>
              <dd className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span>
                  <span className="font-mono tabular-nums">{formatPrice(paid.amountCents)}</span>
                  {` · ${PAYMENT_METHODS[paid.method]}`}
                </span>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="h-auto p-0 text-muted-foreground"
                  disabled={payment.isPending}
                  onClick={() =>
                    payment.mutate(null, {
                      onSuccess: () => toast.success("Encaissement annulé"),
                      onError: (error) => toast.error(getErrorMessage(error)),
                    })
                  }
                >
                  Annuler l’encaissement
                </Button>
              </dd>
            </div>
          )}
        </dl>
        {canPay && (
          <PaymentForm
            key={booking.id}
            defaultCents={summary.servicePriceCents}
            pending={payment.isPending}
            onPay={(input) =>
              payment.mutate(input, {
                onSuccess: () =>
                  toast.success(`${formatPrice(input.amountCents)} encaissés`, {
                    description: PAYMENT_METHODS[input.method],
                  }),
                onError: (error) => toast.error(getErrorMessage(error)),
              })
            }
          />
        )}
      </div>
      <DialogFooter>
        <AlertDialog onOpenChange={(open) => !open && deleteBooking.reset()}>
          <AlertDialogTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="lg"
                className="text-destructive sm:mr-auto"
              >
                <Trash2Icon data-icon="inline-start" />
                {isAppointment ? "Annuler le rendez-vous" : "Supprimer"}
              </Button>
            }
          />
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {isAppointment ? "Annuler ce rendez-vous ?" : "Supprimer cette indisponibilité ?"}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {isAppointment
                  ? "Le créneau redeviendra réservable. Le client n'est pas prévenu automatiquement."
                  : "Le collaborateur redeviendra réservable sur cette plage."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            {deleteBooking.isError && (
              <FieldError>{getErrorMessage(deleteBooking.error)}</FieldError>
            )}
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deleteBooking.isPending}>Retour</AlertDialogCancel>
              <Button
                variant="destructive"
                disabled={deleteBooking.isPending}
                onClick={() =>
                  deleteBooking.mutate(undefined, {
                    onSuccess: () => {
                      toast.success(
                        isAppointment ? "Rendez-vous annulé" : "Indisponibilité supprimée",
                      );
                      onDeleted();
                    },
                  })
                }
              >
                {deleteBooking.isPending
                  ? "Suppression…"
                  : isAppointment
                    ? "Annuler le rendez-vous"
                    : "Supprimer"}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <DialogClose render={<Button variant="outline" size="lg" />}>Fermer</DialogClose>
        <Button size="lg" variant={canPay ? "outline" : "default"} onClick={onEdit}>
          <PencilIcon data-icon="inline-start" />
          Modifier
        </Button>
      </DialogFooter>
    </>
  );
}

function PaymentForm({
  defaultCents,
  pending,
  onPay,
}: {
  defaultCents: number | undefined;
  pending: boolean;
  onPay: (input: { amountCents: number; method: PaymentMethod }) => void;
}) {
  const [amount, setAmount] = useState(
    defaultCents === undefined ? "" : toPriceInput(defaultCents),
  );
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [touched, setTouched] = useState(false);
  const valid = PRICE_PATTERN.test(amount.trim());

  return (
    <form
      className="flex flex-col gap-3 border-t pt-4"
      onSubmit={(event) => {
        event.preventDefault();
        setTouched(true);
        if (valid) onPay({ amountCents: toCents(amount.trim()), method });
      }}
    >
      <Field data-invalid={touched && !valid}>
        <FieldLabel htmlFor="payment-amount">Montant encaissé</FieldLabel>
        <InputGroup>
          <InputGroupInput
            id="payment-amount"
            inputMode="decimal"
            autoComplete="off"
            className="font-mono tabular-nums"
            value={amount}
            aria-invalid={touched && !valid}
            onChange={(event) => setAmount(event.target.value)}
            onBlur={() => setTouched(true)}
          />
          <InputGroupAddon align="inline-end">€</InputGroupAddon>
        </InputGroup>
        {touched && !valid && <FieldError>Montant invalide, par exemple 45 ou 45,50</FieldError>}
      </Field>
      <Tabs value={method} onValueChange={(value: PaymentMethod) => setMethod(value)}>
        <TabsList className="w-full" aria-label="Moyen de paiement">
          {Object.entries(PAYMENT_METHODS).map(([value, label]) => (
            <TabsTrigger key={value} value={value}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <Button type="submit" size="lg" disabled={pending}>
        {pending
          ? "Encaissement…"
          : valid
            ? `Encaisser ${formatPrice(toCents(amount.trim()))} · ${PAYMENT_METHODS[method]}`
            : "Encaisser"}
      </Button>
    </form>
  );
}
