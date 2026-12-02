import { useEffect, useState } from "react";
import { useCustomers } from "@/features/customers/hooks/use-customers";

const MIN_QUERY_LENGTH = 2;

export const useDebounced = (value: string, delay: number) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
};

export const useCustomerSearch = (businessId: string, query: string) => {
  const search = useDebounced(query.trim(), 250);
  const enabled = search.length >= MIN_QUERY_LENGTH;
  const result = useCustomers(businessId, { search, accounts: true, page: 1 }, enabled);
  return { ...result, enabled, tooShort: query.trim().length < MIN_QUERY_LENGTH };
};
