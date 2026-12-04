import { useMutation, useQueryClient } from "@tanstack/react-query";
import { accountingKeys } from "@/features/accounting/api/accounting.keys";
import { bookingKeys } from "@/features/bookings/api/booking.keys";
import { createAppointment } from "@/features/bookings/api/create-appointment";
import { createBlock } from "@/features/bookings/api/create-block";
import { updateAppointment } from "@/features/bookings/api/update-appointment";
import { customerKeys } from "@/features/customers/api/customer.keys";
import { updateBlock } from "@/features/bookings/api/update-block";
import type { AppointmentInput, BlockInput } from "@/features/bookings/types/booking.types";

export const useSaveAppointment = (businessId: string, bookingId: string | undefined) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AppointmentInput) =>
      bookingId && input.employeeId
        ? updateAppointment(businessId, bookingId, { ...input, employeeId: input.employeeId })
        : createAppointment(businessId, input),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: bookingKeys.businessLists(businessId) }),
        queryClient.invalidateQueries({ queryKey: customerKeys.businessLists(businessId) }),
        queryClient.invalidateQueries({ queryKey: accountingKeys.business(businessId) }),
      ]),
  });
};

export const useSaveBlock = (businessId: string, bookingId: string | undefined) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: BlockInput) =>
      bookingId ? updateBlock(businessId, bookingId, input) : createBlock(businessId, input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: bookingKeys.businessLists(businessId) }),
  });
};
