import { useMutation, useQueryClient } from "@tanstack/react-query";
import { bookingKeys } from "@/features/bookings/api/booking.keys";
import { customerKeys } from "@/features/customers/api/customer.keys";
import { updateCustomer } from "@/features/customers/api/update-customer";
import type { CustomerFormInput } from "@/features/customers/types/customer.types";

export const useUpdateCustomer = (businessId: string, key: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CustomerFormInput) => updateCustomer(businessId, key, input),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: customerKeys.businessLists(businessId) }),
        queryClient.invalidateQueries({ queryKey: bookingKeys.businessLists(businessId) }),
      ]),
  });
};
