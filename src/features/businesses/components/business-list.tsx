import { Link } from "@tanstack/react-router";
import { ChevronRightIcon, PlusIcon } from "lucide-react";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BusinessFormDialog } from "@/features/businesses/components/business-form-dialog";
import type { Business } from "@/features/businesses/types/business.types";

type BusinessListProps = { businesses: readonly Business[] };

function BusinessTable({ businesses }: BusinessListProps) {
  return (
    <div className="hidden overflow-hidden rounded-2xl border bg-card md:block">
      <Table className="table-fixed">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-1/3 px-4 text-muted-foreground">Nom</TableHead>
            <TableHead className="px-4 text-muted-foreground">Description</TableHead>
            <TableHead className="w-12 px-4">
              <span className="sr-only">Ouvrir</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {businesses.map((business) => (
            // The name link is stretched over the whole row: one target, one tab stop.
            <TableRow
              key={business.id}
              className="relative cursor-pointer active:bg-muted has-focus-visible:bg-muted"
            >
              <TableCell className="truncate px-4 py-3.5 font-medium">
                <Link
                  to="/businesses/$id"
                  params={{ id: business.id }}
                  className="outline-none after:absolute after:inset-0"
                >
                  {business.name}
                </Link>
              </TableCell>
              <TableCell className="truncate px-4 py-3.5 text-muted-foreground">
                {business.description}
              </TableCell>
              <TableCell className="px-4 py-3.5 text-right">
                <ChevronRightIcon className="ml-auto size-4 text-muted-foreground" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function BusinessGroupedList({ businesses }: BusinessListProps) {
  return (
    <ul className="divide-y overflow-hidden rounded-2xl border bg-card md:hidden">
      {businesses.map((business) => (
        <li key={business.id}>
          <Link
            to="/businesses/$id"
            params={{ id: business.id }}
            className="flex w-full items-center gap-4 px-4 py-3.5 text-left transition-colors outline-none hover:bg-muted/60 focus-visible:bg-muted active:bg-muted"
          >
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate font-medium">{business.name}</span>
              <span className="line-clamp-2 text-sm text-muted-foreground">
                {business.description}
              </span>
            </span>
            <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function BusinessList({ businesses }: BusinessListProps) {
  if (businesses.length === 0) {
    return (
      <EmptyState
        title="Aucun business"
        description="Créez le premier pour commencer."
        action={
          <BusinessFormDialog
            trigger={
              <Button size="lg">
                <PlusIcon data-icon="inline-start" />
                Nouveau business
              </Button>
            }
          />
        }
      />
    );
  }

  // Same data, two layouts: a table needs width, a grouped list fits a phone.
  return (
    <>
      <BusinessTable businesses={businesses} />
      <BusinessGroupedList businesses={businesses} />
    </>
  );
}
