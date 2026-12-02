export const bookingKeys = {
  all: ["bookings"] as const,
  lists: () => [...bookingKeys.all, "list"] as const,
  businessLists: (businessId: string) => [...bookingKeys.lists(), businessId] as const,
  list: (businessId: string, from: string, to: string) =>
    [...bookingKeys.businessLists(businessId), { from, to }] as const,
};
