import { useEffect, useState } from 'react';
import { useSuspenseQueries } from '@tanstack/react-query';

import { ReservationTimeline } from 'pages/components/ReservationTimeline';
import { reservationQueries } from 'pages/reservation/queries';

interface ReservationTimelineSectionProps {
  selectedDate: string;
}

export function ReservationTimelineSection({ selectedDate }: ReservationTimelineSectionProps) {
  const [activeReservationId, setActiveReservationId] = useState<string | null>(null);
  const [roomsQuery, reservationsQuery] = useSuspenseQueries({
    queries: [reservationQueries.rooms(), reservationQueries.reservations(selectedDate)],
  });

  useEffect(() => {
    setActiveReservationId(null);
  }, [selectedDate]);

  return (
    <ReservationTimeline
      rooms={roomsQuery.data}
      reservations={reservationsQuery.data}
      activeReservationId={activeReservationId}
      onToggleReservation={reservationId => {
        setActiveReservationId(currentReservationId =>
          currentReservationId === reservationId ? null : reservationId
        );
      }}
    />
  );
}
