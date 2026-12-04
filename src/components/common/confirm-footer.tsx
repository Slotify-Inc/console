import { Trash2Icon } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { FieldError } from "@/components/ui/field";
import { getErrorMessage } from "@/lib/api/api-error";

type ConfirmFooterProps = {
  label: string;
  title: string;
  description: string;
  pending: boolean;
  error: unknown;
  onConfirm: () => void;
  onCancel: () => void;
  children: ReactNode;
};

export function ConfirmFooter({
  label,
  title,
  description,
  pending,
  error,
  onConfirm,
  onCancel,
  children,
}: ConfirmFooterProps) {
  const [confirming, setConfirming] = useState(false);
  const back = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (confirming) back.current?.focus();
  }, [confirming]);

  if (!confirming)
    return (
      <DialogFooter>
        <Button
          type="button"
          variant="ghost"
          size="lg"
          className="text-destructive sm:mr-auto"
          onClick={() => setConfirming(true)}
        >
          <Trash2Icon data-icon="inline-start" />
          {label}
        </Button>
        {children}
      </DialogFooter>
    );

  return (
    <DialogFooter
      role="alertdialog"
      aria-labelledby="confirm-footer-title"
      aria-describedby="confirm-footer-description"
      className="bg-destructive/5 sm:flex-col sm:items-stretch"
    >
      <div className="flex flex-col gap-1">
        <p id="confirm-footer-title" className="font-medium">
          {title}
        </p>
        <p id="confirm-footer-description" className="text-sm text-muted-foreground">
          {description}
        </p>
        {error !== null && <FieldError>{getErrorMessage(error)}</FieldError>}
      </div>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          size="lg"
          ref={back}
          disabled={pending}
          onClick={() => {
            onCancel();
            setConfirming(false);
          }}
        >
          Retour
        </Button>
        <Button
          type="button"
          variant="destructive"
          size="lg"
          disabled={pending}
          onClick={onConfirm}
        >
          {pending ? "Suppression…" : label}
        </Button>
      </div>
    </DialogFooter>
  );
}
