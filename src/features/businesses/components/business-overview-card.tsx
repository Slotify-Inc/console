import { Link } from "@tanstack/react-router";
import { ArrowRightIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Business } from "@/features/businesses/types/business.types";

const PREVIEW_SIZE = 5;

export function BusinessOverviewCard({ businesses }: { businesses: readonly Business[] }) {
  const preview = businesses.slice(0, PREVIEW_SIZE);

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle className="font-heading text-base font-semibold tracking-tight">
          Établissements
        </CardTitle>
        <CardDescription>
          {businesses.length > PREVIEW_SIZE
            ? `${PREVIEW_SIZE} sur ${businesses.length}`
            : "Inscrits sur la plateforme"}
        </CardDescription>
        <CardAction>
          <Link to="/businesses" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            Tout voir
            <ArrowRightIcon data-icon="inline-end" />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        {preview.length === 0 ? (
          <p className="py-6 text-center text-muted-foreground">
            Aucun établissement pour l’instant.
          </p>
        ) : (
          <ul className="divide-y">
            {preview.map((business) => (
              <li key={business.id} className="flex flex-col gap-0.5 py-3 first:pt-0 last:pb-0">
                <span className="truncate font-medium">{business.name}</span>
                <span className="truncate text-muted-foreground">{business.description}</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
