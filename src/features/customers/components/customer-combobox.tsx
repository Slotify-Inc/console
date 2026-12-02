import { useState } from "react";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { useCustomerSearch } from "@/features/customers/hooks/use-customer-search";
import type { CustomerOption } from "@/features/customers/types/customer.types";

type CustomerComboboxProps = {
  businessId: string;
  id: string;
  value: CustomerOption | null;
  onChange: (customer: CustomerOption | null) => void;
};

export function CustomerCombobox({ businessId, id, value, onChange }: CustomerComboboxProps) {
  const [query, setQuery] = useState("");
  const { data, isFetching, isError, tooShort } = useCustomerSearch(businessId, query);
  const items: CustomerOption[] = tooShort
    ? []
    : (data?.items ?? []).flatMap((customer) =>
        customer.userId === null
          ? []
          : [
              {
                id: customer.userId,
                name: customer.name,
                phone: customer.phone ?? "",
                ...(customer.email ? { email: customer.email } : {}),
              },
            ],
      );
  const empty = tooShort
    ? "Tapez au moins 2 caractères"
    : isError
      ? "La recherche a échoué"
      : isFetching
        ? "Recherche…"
        : "Aucun client inscrit ne correspond";

  return (
    <Combobox
      items={items}
      filter={null}
      value={value}
      onValueChange={(next: CustomerOption | null) => onChange(next)}
      onInputValueChange={setQuery}
      itemToStringLabel={(customer: CustomerOption) => customer.name}
      isItemEqualToValue={(a: CustomerOption, b: CustomerOption) => a.id === b.id}
    >
      <ComboboxInput
        id={id}
        className="w-full"
        placeholder="Nom, e-mail ou téléphone"
        showTrigger={false}
        showClear={value !== null}
        autoComplete="off"
      />
      <ComboboxContent>
        <ComboboxEmpty>{empty}</ComboboxEmpty>
        <ComboboxList>
          {(customer: CustomerOption) => (
            <ComboboxItem key={customer.id} value={customer}>
              <span className="flex min-w-0 flex-col">
                <span className="truncate">{customer.name}</span>
                <span className="truncate text-xs text-muted-foreground">
                  <span className="font-mono tabular-nums">{customer.phone}</span>
                  {customer.email && ` · ${customer.email}`}
                </span>
              </span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
