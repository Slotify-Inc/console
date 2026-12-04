import type { ReactNode } from "react";
import { toast } from "sonner";
import { ConfirmFooter } from "@/components/common/confirm-footer";
import { useDeleteService } from "@/features/catalog/hooks/use-delete-service";
import type { Service } from "@/features/catalog/types/catalog.types";

type DeleteServiceFooterProps = {
  businessId: string;
  service: Service;
  onDeleted: () => void;
  children: ReactNode;
};

export function DeleteServiceFooter({
  businessId,
  service,
  onDeleted,
  children,
}: DeleteServiceFooterProps) {
  const deleteService = useDeleteService(businessId, service.id);

  return (
    <ConfirmFooter
      label="Supprimer"
      title={`Supprimer « ${service.name} » ?`}
      description="Si elle a déjà été réservée, elle sera archivée : elle disparaît du catalogue mais garde son nom dans le planning et la comptabilité, et vous pourrez la restaurer. Sinon, elle sera supprimée définitivement."
      pending={deleteService.isPending}
      error={deleteService.error}
      onCancel={deleteService.reset}
      onConfirm={() =>
        deleteService.mutate(undefined, {
          onSuccess: ({ outcome }) => {
            toast.success(outcome === "archived" ? "Prestation archivée" : "Prestation supprimée", {
              description: service.name,
            });
            onDeleted();
          },
        })
      }
    >
      {children}
    </ConfirmFooter>
  );
}
