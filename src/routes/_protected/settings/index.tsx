import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/page-header";
import { AccountSection } from "@/features/account/components/account-section";
import { AdminsPanel } from "@/features/account/components/admins-panel";
import { EmailForm } from "@/features/account/components/email-form";
import { PasswordForm } from "@/features/account/components/password-form";
import { adminsQueryOptions, useAdmins } from "@/features/account/hooks/use-admins";

export const Route = createFileRoute("/_protected/settings/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(adminsQueryOptions()),
  head: () => ({ meta: [{ title: "Paramètres · Slotify" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user } = Route.useRouteContext();
  const { data: admins } = useAdmins();

  return (
    <>
      <PageHeader title="Paramètres" description="Votre compte et les accès à la console" />
      <div className="flex flex-col gap-4">
        <AccountSection
          title="Adresse e-mail"
          description={`Vous vous connectez avec ${user.email}.`}
        >
          <EmailForm key={user.email} user={user} />
        </AccountSection>
        <AccountSection title="Mot de passe" description="8 caractères minimum.">
          <PasswordForm />
        </AccountSection>
        <AdminsPanel admins={admins} currentUserId={user.id} />
      </div>
    </>
  );
}
