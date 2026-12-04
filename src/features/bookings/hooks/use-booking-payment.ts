import { useMutation, useQueryClient } from "@tanstack/react-query";
import { accountingKeys } from "@/features/accounting/api/accounting.keys";
import { bookingKeys } from "@/features/bookings/api/booking.keys";
import { cancelPayment, payBooking } from "@/features/bookings/api/pay-booking";
import type { PaymentInput } from "@/features/bookings/types/booking.types";

export const useBookingPayment = (businessId: string, id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: PaymentInput | null) =>
      input ? payBooking(businessId, id, input) : cancelPayment(businessId, id),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: bookingKeys.businessLists(businessId) }),
        queryClient.invalidateQueries({ queryKey: accountingKeys.business(businessId) }),
      ]),
  });
};
