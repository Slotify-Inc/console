export const accountingKeys = {
  all: ["accounting"] as const,
  business: (businessId: string) => [...accountingKeys.all, businessId] as const,
  year: (businessId: string, year: number) =>
    [...accountingKeys.business(businessId), year] as const,
};
