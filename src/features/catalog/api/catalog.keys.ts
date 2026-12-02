export const catalogKeys = {
  all: ["catalog"] as const,
  details: () => [...catalogKeys.all, "detail"] as const,
  detail: (businessId: string) => [...catalogKeys.details(), businessId] as const,
};
