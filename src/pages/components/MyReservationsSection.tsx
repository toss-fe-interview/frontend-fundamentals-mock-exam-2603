import { useMutation, useQueryClient, useSuspenseQueries } from '@tanstack/react-query';

import { Reservation } from '_tosslib/server/types';
import {
  MyReservationsList,
  ReservationWithRoomName,
} from 'pages/components/MyReservationsList';
import { cancelReservation } from 'pages/remotes';
import { reservationQueries } from 'pages/reservation/queries';
import { ReservationFeedback } from 'pages/reservation/types';

interface MyReservationsSectionProps {
  selectedDate: string;
  onFeedback: (feedback: ReservationFeedback) => void;
}

export function MyReservationsSection({
  selectedDate,
  onFeedback,
}: MyReservationsSectionProps) {
  const queryClient = useQueryClient();
  const [roomsQuery, myReservationsQuery] = useSuspenseQueries({
    queries: [reservationQueries.rooms(), reservationQueries.myReservations()],
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => cancelReservation(id),
    useErrorBoundary: false,
  });

  const roomNameById = roomsQuery.data.reduce<Record<string, string>>((acc, room) => {
    acc[room.id] = room.name;
    return acc;
  }, {});

  const reservations: ReservationWithRoomName[] = myReservationsQuery.data.map(reservation => ({
    ...reservation,
    roomName: roomNameById[reservation.roomId] ?? reservation.roomId,
  }));

  const handleCancel = async (reservation: Reservation) => {
    try {
      await cancelMutation.mutateAsync(reservation.id);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: reservationQueries.myReservations().queryKey }),
        queryClient.invalidateQueries({ queryKey: reservationQueries.reservations(selectedDate).queryKey }),
        reservation.date !== selectedDate
          ? queryClient.invalidateQueries({
              queryKey: reservationQueries.reservations(reservation.date).queryKey,
            })
          : Promise.resolve(),
      ]);
      onFeedback({ type: 'success', text: '예약이 취소되었습니다.' });
    } catch {
      onFeedback({ type: 'error', text: '취소에 실패했습니다.' });
    }
  };

  return (
    <MyReservationsList
      reservations={reservations}
      isCancelling={cancelMutation.isLoading}
      onCancel={reservation => {
        if (window.confirm('정말 취소하시겠습니까?')) {
          handleCancel(reservation);
        }
      }}
    />
  );
}
