import { keepPreviousData, queryOptions, useQuery } from "@tanstack/react-query";
import { bookingKeys } from "@/features/bookings/api/booking.keys";
import { getBookings } from "@/features/bookings/api/get-bookings";

export const bookingsQueryOptions = (businessId: string, from: string, to: string) =>
  queryOptions({
    queryKey: bookingKeys.list(businessId, from, to),
    queryFn: ({ signal }) => getBookings(businessId, from, to, signal),
  });

export const useBookings = (businessId: string, from: string, to: string) =>
  useQuery({ ...bookingsQueryOptions(businessId, from, to), placeholderData: keepPreviousData });
