import { useMutation, useQueryClient } from "@tanstack/react-query";
import { bookingKeys } from "@/features/bookings/api/booking.keys";
import { deleteBooking } from "@/features/bookings/api/delete-booking";

export const useDeleteBooking = (businessId: string, id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteBooking(businessId, id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: bookingKeys.businessLists(businessId) }),
  });
};
