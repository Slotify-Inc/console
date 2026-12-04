import { useMutation, useQueryClient } from "@tanstack/react-query";
import { accountingKeys } from "@/features/accounting/api/accounting.keys";
import { bookingKeys } from "@/features/bookings/api/booking.keys";
import { customerKeys } from "@/features/customers/api/customer.keys";
import { deleteBooking } from "@/features/bookings/api/delete-booking";

export const useDeleteBooking = (businessId: string, id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteBooking(businessId, id),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: bookingKeys.businessLists(businessId) }),
        queryClient.invalidateQueries({ queryKey: customerKeys.businessLists(businessId) }),
        queryClient.invalidateQueries({ queryKey: accountingKeys.business(businessId) }),
      ]),
  });
};
