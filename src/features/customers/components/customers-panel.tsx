import { ChevronLeftIcon, ChevronRightIcon, PencilIcon, SearchIcon } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { LoadingState } from "@/components/common/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Business } from "@/features/businesses/types/business.types";
import { CustomerFormDialog } from "@/features/customers/components/customer-form-dialog";
import { useDebounced } from "@/features/customers/hooks/use-customer-search";
import { useCustomers } from "@/features/customers/hooks/use-customers";
import { CUSTOMERS_PAGE_SIZE } from "@/features/customers/schemas/customer.schema";
import type { Customer } from "@/features/customers/types/customer.types";

function Name({ customer }: { customer: Customer }) {
  return (
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="flex min-w-0 items-center gap-2">
        <span className="truncate font-medium">{customer.name}</span>
        {customer.userId && <Badge variant="secondary">Inscrit</Badge>}
      </span>
      {customer.email && (
        <span className="truncate text-sm text-muted-foreground">{customer.email}</span>
      )}
    </span>
  );
}

export function CustomersPanel({ business }: { business: Business }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Customer | null>(null);
  const search = useDebounced(query.trim(), 250);
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useCustomers(
    business.id,
    { search, accounts: false, page },
  );
  const dateFormat = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeZone: business.timezone,
  });
  const formatDate = (iso: string | null) => (iso ? dateFormat.format(new Date(iso)) : "—");
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / CUSTOMERS_PAGE_SIZE));

  const row = (customer: Customer) => (
    <TableRow
      key={customer.key}
      className="cursor-pointer active:bg-muted"
      onClick={() => setEditing(customer)}
    >
      <TableCell className="px-4 py-3">
        <Name customer={customer} />
      </TableCell>
      <TableCell className="px-4 py-3 font-mono text-sm tabular-nums">
        {customer.phone ?? "—"}
      </TableCell>
      <TableCell className="px-4 py-3 text-right font-mono tabular-nums">
        {customer.appointmentCount}
      </TableCell>
      <TableCell className="px-4 py-3 text-sm">{formatDate(customer.lastAppointmentAt)}</TableCell>
      <TableCell className="px-4 py-3 text-sm">{formatDate(customer.nextAppointmentAt)}</TableCell>
      <TableCell className="px-4 py-3 text-right">
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Modifier ${customer.name}`}
          onClick={(event) => {
            event.stopPropagation();
            setEditing(customer);
          }}
        >
          <PencilIcon />
        </Button>
      </TableCell>
    </TableRow>
  );

  return (
    <div className="flex flex-col gap-4">
      <InputGroup className="sm:max-w-sm">
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(1);
          }}
          placeholder="Nom, e-mail ou téléphone"
          aria-label="Rechercher un client"
        />
      </InputGroup>

      {isPending ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : data.items.length === 0 ? (
        <EmptyState
          title={search ? "Aucun client ne correspond" : "Aucun client"}
          description={
            search
              ? "Essayez un autre nom, e-mail ou numéro."
              : "Les clients apparaissent ici dès leur premier rendez-vous."
          }
        />
      ) : (
        <div className={isPlaceholderData ? "opacity-60 transition-opacity" : undefined}>
          <div className="hidden overflow-hidden rounded-2xl border bg-card md:block">
            <Table className="table-fixed">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-4 text-muted-foreground">Client</TableHead>
                  <TableHead className="w-44 px-4 text-muted-foreground">Téléphone</TableHead>
                  <TableHead className="w-16 px-4 text-right text-muted-foreground">RDV</TableHead>
                  <TableHead className="w-32 px-4 text-muted-foreground">Dernier</TableHead>
                  <TableHead className="w-32 px-4 text-muted-foreground">Prochain</TableHead>
                  <TableHead className="w-14 px-4">
                    <span className="sr-only">Modifier</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>{data.items.map(row)}</TableBody>
            </Table>
          </div>
          <ul className="divide-y overflow-hidden rounded-2xl border bg-card md:hidden">
            {data.items.map((customer) => (
              <li key={customer.key}>
                <button
                  type="button"
                  onClick={() => setEditing(customer)}
                  className="flex w-full items-center gap-4 px-4 py-3.5 text-left transition-colors outline-none hover:bg-muted/60 focus-visible:bg-muted active:bg-muted"
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <Name customer={customer} />
                    <span className="truncate text-sm text-muted-foreground">
                      {customer.phone && (
                        <span className="font-mono tabular-nums">{customer.phone} · </span>
                      )}
                      <span className="font-mono tabular-nums">{customer.appointmentCount}</span>{" "}
                      RDV
                      {customer.nextAppointmentAt &&
                        ` · prochain ${formatDate(customer.nextAppointmentAt)}`}
                    </span>
                  </span>
                  <PencilIcon className="size-4 shrink-0 text-muted-foreground" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {data && pages > 1 && (
        <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
          <span className="font-mono tabular-nums">
            {(page - 1) * CUSTOMERS_PAGE_SIZE + 1}–
            {Math.min(page * CUSTOMERS_PAGE_SIZE, data.total)} sur {data.total}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="Page précédente"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeftIcon />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Page suivante"
              disabled={page >= pages}
              onClick={() => setPage(page + 1)}
            >
              <ChevronRightIcon />
            </Button>
          </div>
        </div>
      )}

      <CustomerFormDialog
        businessId={business.id}
        customer={editing}
        onOpenChange={(open) => !open && setEditing(null)}
      />
    </div>
  );
}
