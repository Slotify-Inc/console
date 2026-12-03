import { cn } from "cn";
import { PencilIcon, Trash2Icon } from "lucide-react";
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
import { FieldError } from "@/components/ui/field";
import { SHEET_DIALOG, SHEET_DIALOG_BODY } from "@/components/common/sheet-dialog";
import { useDeleteBooking } from "@/features/bookings/hooks/use-delete-booking";
import type { Booking } from "@/features/bookings/types/booking.types";
import { getErrorMessage } from "@/lib/api/api-error";

export type BookingSummary = {
  booking: Booking;
  title: string;
  when: string;
  employeeName: string;
  serviceName: string | undefined;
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
      <dl
        className={cn(
          SHEET_DIALOG_BODY,
          "grid grid-cols-[auto_1fr] content-start gap-x-6 gap-y-2 text-sm",
        )}
      >
        {rows.map((row) => (
          <div key={row.label} className="contents">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className={row.mono ? "font-mono tabular-nums" : "break-words"}>{row.value}</dd>
          </div>
        ))}
      </dl>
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
        <Button size="lg" onClick={onEdit}>
          <PencilIcon data-icon="inline-start" />
          Modifier
        </Button>
      </DialogFooter>
    </>
  );
}
