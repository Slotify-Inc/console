import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRightIcon, PlusIcon } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { StatCard } from "@/components/common/stat-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BusinessFormDialog } from "@/features/businesses/components/business-form-dialog";
import { BusinessOverviewCard } from "@/features/businesses/components/business-overview-card";
import { businessesQueryOptions, useBusinesses } from "@/features/businesses/hooks/use-businesses";

const timeFormat = new Intl.DateTimeFormat("fr-FR", { timeStyle: "short" });

export const Route = createFileRoute("/_protected/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(businessesQueryOptions()),
  head: () => ({ meta: [{ title: "Tableau de bord · Slotify" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { user, sessionExpiresAt } = Route.useRouteContext();
  const { data: businesses } = useBusinesses();

  return (
    <>
      <PageHeader
        title={`Bonjour, ${user.firstName}`}
        description="Vue d’ensemble de la plateforme."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Établissements"
          value={businesses.length}
          footer={
            <Link to="/businesses" className="inline-flex items-center gap-1 hover:text-foreground">
              Gérer
              <ArrowRightIcon className="size-3.5" />
            </Link>
          }
        />
        <StatCard
          label="Session active jusqu’à"
          value={sessionExpiresAt ? timeFormat.format(sessionExpiresAt) : "—"}
          footer="Reconnexion requise ensuite"
        />
        <StatCard
          label="Accès"
          value={<span className="font-heading">Administrateur</span>}
          footer={<span className="truncate">{user.email}</span>}
        />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <BusinessOverviewCard businesses={businesses} />
        </div>
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="font-heading text-base font-semibold tracking-tight">
              Actions rapides
            </CardTitle>
            <CardDescription>Les tâches courantes.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <BusinessFormDialog
              trigger={
                <Button size="lg" className="w-full">
                  <PlusIcon data-icon="inline-start" />
                  Nouvel établissement
                </Button>
              }
            />
            <Link
              to="/businesses"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "w-full",
              })}
            >
              Gérer les établissements
            </Link>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
