import { UserPlusIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AccountSection } from "@/features/account/components/account-section";
import { AdminFormDialog } from "@/features/account/components/admin-form-dialog";
import type { AdminDialogState } from "@/features/account/components/admin-form-dialog";
import { AdminList } from "@/features/account/components/admin-list";
import { DeleteAdminDialog } from "@/features/account/components/delete-admin-dialog";
import type { User } from "@/features/auth/types/auth.types";

type AdminsPanelProps = {
  admins: readonly User[];
  currentUserId: string;
};

export function AdminsPanel({ admins, currentUserId }: AdminsPanelProps) {
  const [formDialog, setFormDialog] = useState<AdminDialogState | null>(null);
  const [deleting, setDeleting] = useState<User | null>(null);

  return (
    <AccountSection
      title="Administrateurs"
      description={`${admins.length} compte${admins.length > 1 ? "s" : ""} avec accès à la console.`}
      action={
        <Button size="lg" onClick={() => setFormDialog({})}>
          <UserPlusIcon data-icon="inline-start" />
          Ajouter
        </Button>
      }
    >
      <AdminList
        admins={admins}
        currentUserId={currentUserId}
        onEdit={(admin) => setFormDialog({ admin })}
        onDelete={setDeleting}
      />
      <AdminFormDialog state={formDialog} onOpenChange={(open) => !open && setFormDialog(null)} />
      <DeleteAdminDialog admin={deleting} onOpenChange={(open) => !open && setDeleting(null)} />
    </AccountSection>
  );
}
