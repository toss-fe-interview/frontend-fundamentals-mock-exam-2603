import { useState } from 'react';

export function useTimelineReservation() {
  const [activeReservationId, setActiveReservationId] = useState<string | null>(null);

  const handleReservationClick = (id: string) => {
    setActiveReservationId(prev => (prev === id ? null : id));
  };

  const closeReservation = () => {
    setActiveReservationId(null);
  };

  return {
    activeReservationId,
    handleReservationClick,
    closeReservation,
    isActive: (id: string) => activeReservationId === id,
  };
}
