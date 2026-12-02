import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { catalogKeys } from "@/features/catalog/api/catalog.keys";
import { orderCategories } from "@/features/catalog/api/order-categories";
import { orderServices } from "@/features/catalog/api/order-services";
import type { Catalog } from "@/features/catalog/types/catalog.types";
import { getErrorMessage } from "@/lib/api/api-error";

type Reorder =
  | { kind: "categories"; ids: readonly string[] }
  | { kind: "services"; categoryId: string | null; ids: readonly string[] };

const byIds = <T extends { id: string }>(items: readonly T[], ids: readonly string[]) =>
  ids.map((id) => items.find((item) => item.id === id)!);

const applyOrder = (catalog: Catalog, order: Reorder): Catalog => {
  if (order.kind === "categories")
    return { ...catalog, categories: byIds(catalog.categories, order.ids) };
  if (order.categoryId === null)
    return { ...catalog, uncategorized: byIds(catalog.uncategorized, order.ids) };
  return {
    ...catalog,
    categories: catalog.categories.map((section) =>
      section.id === order.categoryId
        ? { ...section, services: byIds(section.services, order.ids) }
        : section,
    ),
  };
};

export const useReorderCatalog = (businessId: string) => {
  const queryClient = useQueryClient();
  const queryKey = catalogKeys.detail(businessId);
  const mutationKey = [...queryKey, "reorder"];

  return useMutation({
    mutationKey,
    mutationFn: (order: Reorder) =>
      order.kind === "categories"
        ? orderCategories(businessId, order.ids)
        : orderServices(businessId, order.categoryId, order.ids),
    onMutate: async (order) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Catalog>(queryKey);
      if (previous) queryClient.setQueryData(queryKey, applyOrder(previous, order));
      return { previous };
    },
    onError: (error, _, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      toast.error("Ordre non enregistré", { description: getErrorMessage(error) });
    },
    onSettled: () =>
      queryClient.isMutating({ mutationKey }) === 1
        ? queryClient.invalidateQueries({ queryKey })
        : undefined,
  });
};
