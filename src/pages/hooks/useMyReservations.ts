import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getMyReservations, cancelReservation } from 'pages/remotes';
import { reservationKeys } from 'pages/queryKeys';
import { Reservation } from 'pages/types';

export function useMyReservations() {
  const queryClient = useQueryClient();
  const { data: myReservationList = [] } = useQuery<Reservation[]>(reservationKeys.my, getMyReservations);

  const [cancelMessage, setCancelMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const cancelMutation = useMutation((id: string) => cancelReservation(id), {
    onSuccess: () => {
      queryClient.invalidateQueries(reservationKeys.all);
      queryClient.invalidateQueries(reservationKeys.my);
    },
  });

  const handleCancel = async (id: string) => {
    try {
      await cancelMutation.mutateAsync(id);
      setCancelMessage({ type: 'success', text: '예약이 취소되었습니다.' });
    } catch {
      setCancelMessage({ type: 'error', text: '취소에 실패했습니다.' });
    }
  };

  return { myReservationList, handleCancel, cancelMessage, setCancelMessage };
}
