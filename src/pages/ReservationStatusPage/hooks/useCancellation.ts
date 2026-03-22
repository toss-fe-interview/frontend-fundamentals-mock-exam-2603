import { extractErrorMessage } from 'pages/utils';
import { useCancelReservation } from './queries';

type Message = { type: 'success' | 'error'; text: string };

export function useCancellation(onMessage: (message: Message) => void) {
  const cancelMutation = useCancelReservation();

  const handleCancel = async (id: string) => {
    try {
      await cancelMutation.mutateAsync(id);
      onMessage({ type: 'success', text: '예약이 취소되었습니다.' });
    } catch (err: unknown) {
      onMessage({ type: 'error', text: extractErrorMessage(err, '취소에 실패했습니다.') });
    }
  };

  return { handleCancel };
}
