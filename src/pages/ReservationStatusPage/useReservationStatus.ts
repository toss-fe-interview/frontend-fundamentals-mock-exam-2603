import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getRooms, getReservations, getMyReservations, cancelReservation } from 'pages/remotes';
import { formatDate } from 'pages/utils';
import { queryKeys } from 'pages/queryKeys';

export function useReservationStatus() {
  const location = useLocation();
  const queryClient = useQueryClient();
  const [date, setDate] = useState(formatDate(new Date()));
  const [activeReservation, setActiveReservation] = useState<string | null>(null);

  const locationState = location.state as { message?: string } | null;
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    locationState?.message ? { type: 'success', text: locationState.message } : null
  );

  useEffect(() => {
    if (locationState?.message) {
      window.history.replaceState({}, '');
    }
  }, [locationState]);

  const { data: rooms = [] } = useQuery(queryKeys.rooms(), getRooms, { suspense: true });
  const { data: reservations = [] } = useQuery(queryKeys.reservations.byDate(date), () => getReservations(date), { enabled: !!date, suspense: true });
  const { data: myReservationList = [] } = useQuery(queryKeys.myReservations(), getMyReservations, { suspense: true });

  const cancelMutation = useMutation((id: string) => cancelReservation(id), {
    onSuccess: () => {
      queryClient.invalidateQueries(queryKeys.reservations.all());
      queryClient.invalidateQueries(queryKeys.myReservations());
    },
  });

  const handleCancel = async (id: string) => {
    try {
      await cancelMutation.mutateAsync(id);
      setMessage({ type: 'success', text: '예약이 취소되었습니다.' });
    } catch {
      setMessage({ type: 'error', text: '취소에 실패했습니다.' });
    }
  };

  const handleReservationClick = (id: string) => {
    setActiveReservation(prev => (prev === id ? null : id));
  };

  const getRoomName = (roomId: string) => rooms.find(r => r.id === roomId)?.name ?? roomId;

  return {
    date,
    setDate,
    rooms,
    reservations,
    myReservationList,
    message,
    activeReservation,
    handleReservationClick,
    handleCancel,
    getRoomName,
  };
}
