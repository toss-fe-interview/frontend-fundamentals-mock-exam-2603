import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cancelReservation } from 'pages/remotes';

export interface CancelMessage {
  type: 'success' | 'error';
  text: string;
}

export function useCancelReservation() {
  const queryClient = useQueryClient();

  const cancelMutation = useMutation((id: string) => cancelReservation(id), {
    onSuccess: () => {
      queryClient.invalidateQueries(['reservations']);
      queryClient.invalidateQueries(['myReservations']);
    },
  });

  const handleCancel = async (id: string): Promise<CancelMessage> => {
    try {
      await cancelMutation.mutateAsync(id);
      return { type: 'success', text: '예약이 취소되었습니다.' };
    } catch {
      return { type: 'error', text: '취소에 실패했습니다.' };
    }
  };

  return { cancelMutation, handleCancel };
}
