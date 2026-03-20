import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { cancelReservation, getMyReservations, getRooms } from 'pages/remotes';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export const useMyReservation = () => {
  const location = useLocation();
  const queryClient = useQueryClient();
  const locationState = location.state as { message?: string } | null;
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    locationState?.message ? { type: 'success', text: locationState.message } : null
  );

  const { data: myReservationList = [] } = useQuery(['myReservations'], getMyReservations);
  const { data: rooms = [] } = useQuery(['rooms'], getRooms);

  useEffect(() => {
    if (locationState?.message) {
      window.history.replaceState({}, '');
    }
  }, [locationState]);

  const cancelMutation = useMutation((id: string) => cancelReservation(id), {
    onSuccess: () => {
      queryClient.invalidateQueries(['reservations']);
      queryClient.invalidateQueries(['myReservations']);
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

  const getRoomName = (roomId: string) =>
    rooms.find((r: { id: string; name: string }) => r.id === roomId)?.name ?? roomId;

  return { myReservationList, message, handleCancel, rooms, getRoomName };
};
