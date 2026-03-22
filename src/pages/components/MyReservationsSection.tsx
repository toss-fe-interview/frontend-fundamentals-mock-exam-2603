import { useSuspenseQueries } from '@tanstack/react-query';

import { MyReservationsList } from 'pages/components/MyReservationsList';
import { getReservationErrorMessage } from 'pages/reservation/errors';
import { useCancelReservationMutation } from 'pages/reservation/hooks/useCancelReservationMutation';
import { reservationQueries } from 'pages/reservation/queries';
import { ReservationFeedback } from 'pages/reservation/types';

interface MyReservationsSectionProps {
  visibleDate: string;
  onFeedback: (feedback: ReservationFeedback) => void;
}

export function MyReservationsSection({
  visibleDate,
  onFeedback,
}: MyReservationsSectionProps) {
  const [roomsQuery, myReservationsQuery] = useSuspenseQueries({
    queries: [reservationQueries.rooms(), reservationQueries.myReservations()],
  });
  const cancelReservationMutation = useCancelReservationMutation({
    visibleDate,
  });

  const roomNameById = roomsQuery.data.reduce<Record<string, string>>((acc, room) => {
    acc[room.id] = room.name;
    return acc;
  }, {});

  return (
    <MyReservationsList
      reservations={myReservationsQuery.data}
      roomNameById={roomNameById}
      isCancelling={cancelReservationMutation.isLoading}
      onCancel={async reservationId => {
        const reservation = myReservationsQuery.data.find(
          myReservation => myReservation.id === reservationId
        );

        if (reservation === undefined) {
          return;
        }

        if (window.confirm('정말 취소하시겠습니까?')) {
          try {
            await cancelReservationMutation.mutateAsync(reservation);
            onFeedback({ type: 'success', text: '예약이 취소되었습니다.' });
          } catch (error) {
            onFeedback({
              type: 'error',
              text: getReservationErrorMessage(error, '취소에 실패했습니다.'),
            });
          }
        }
      }}
    />
  );
}
