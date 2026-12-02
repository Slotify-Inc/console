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
import type { BusinessLite } from "@/features/businesses/types/business.types";

const PREVIEW_SIZE = 5;

export function BusinessOverviewCard({ businesses }: { businesses: readonly BusinessLite[] }) {
  const preview = businesses.slice(0, PREVIEW_SIZE);

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle className="font-heading text-base font-semibold tracking-tight">
          Business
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
          <p className="py-6 text-center text-muted-foreground">Aucun business pour l’instant.</p>
        ) : (
          <ul className="divide-y">
            {preview.map((business) => (
              <li key={business.id} className="py-1 first:pt-0 last:pb-0">
                <Link
                  to="/businesses/$id"
                  params={{ id: business.id }}
                  className="-mx-2 flex flex-col gap-0.5 rounded-lg px-2 py-2 transition-colors outline-none hover:bg-muted/60 focus-visible:bg-muted active:bg-muted"
                >
                  <span className="truncate font-medium">{business.name}</span>
                  <span className="truncate text-muted-foreground">{business.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
