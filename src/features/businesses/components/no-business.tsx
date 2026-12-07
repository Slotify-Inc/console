import { PlusIcon } from "lucide-react";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { BusinessFormDialog } from "@/features/businesses/components/business-form-dialog";

export function NoBusiness({ description }: { description: string }) {
  return (
    <EmptyState
      title="Aucun business"
      description={description}
      action={
        <BusinessFormDialog
          trigger={
            <Button size="lg">
              <PlusIcon data-icon="inline-start" />
              Créer le business
            </Button>
          }
        />
      }
    />
  );
}
