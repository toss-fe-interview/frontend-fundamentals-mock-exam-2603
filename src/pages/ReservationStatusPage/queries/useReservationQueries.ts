import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { cancelReservation, createReservation, getMyReservations, getReservations, getRooms } from 'pages/remotes';
import { Reservation, ReservationFilter, ReservationPayload, Room } from 'types/reservations';

export const TANSTACK_QUERY_KEY = {
  rooms: 'rooms',
  reservations: 'reservations',
  myReservations: 'myReservations',
} as const;

const useReservationQueries = (filters: ReservationFilter) => {
  const queryClient = useQueryClient();

  const roomsQuery = useQuery<Room[]>([TANSTACK_QUERY_KEY.rooms], getRooms, {
    staleTime: 1000 * 60 * 60,
  });

  const reservationsQuery = useQuery<Reservation[]>(
    [TANSTACK_QUERY_KEY.reservations, filters],
    () => getReservations(filters.dateISO),
    { enabled: !!filters.dateISO }
  );

  const myReservationsQuery = useQuery<Reservation[]>([TANSTACK_QUERY_KEY.myReservations], getMyReservations);

  const createMutation = useMutation((payload: ReservationPayload) => createReservation(payload), {
    onSuccess: () => {
      queryClient.invalidateQueries([TANSTACK_QUERY_KEY.reservations]);
      queryClient.invalidateQueries([TANSTACK_QUERY_KEY.myReservations]);
    },
  });

  const cancelMutation = useMutation<{ ok: boolean }, unknown, string>(id => cancelReservation(id), {
    onSuccess: () => {
      queryClient.invalidateQueries([TANSTACK_QUERY_KEY.reservations]);
      queryClient.invalidateQueries([TANSTACK_QUERY_KEY.myReservations]);
    },
  });

  return {
    rooms: roomsQuery.data ?? [],
    reservations: reservationsQuery.data ?? [],
    myReservations: myReservationsQuery.data ?? [],
    create: createMutation.mutateAsync,
    cancel: cancelMutation.mutateAsync,
    isLoading: roomsQuery.isLoading || reservationsQuery.isLoading,
  };
};

export default useReservationQueries;
