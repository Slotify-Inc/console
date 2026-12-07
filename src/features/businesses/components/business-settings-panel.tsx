import { PencilIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BusinessFormDialog } from "@/features/businesses/components/business-form-dialog";
import type { Business } from "@/features/businesses/types/business.types";

export function BusinessSettingsPanel({ business }: { business: Business }) {
  return (
    <Card className="rounded-2xl">
      <CardContent className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-sm font-medium">Informations</h2>
          <p className="text-sm text-muted-foreground">Nom et description affichés aux clients.</p>
        </div>
        <BusinessFormDialog
          business={business}
          trigger={
            <Button variant="outline">
              <PencilIcon data-icon="inline-start" />
              Modifier
            </Button>
          }
        />
      </CardContent>
    </Card>
  );
}
