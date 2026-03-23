import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createReservation } from 'pages/remotes';
import { reservationKeys } from 'pages/queryKeys';

interface CreateReservationParams {
  roomId: string;
  date: string;
  start: string;
  end: string;
  attendees: number;
  equipment: string[];
}

export function useCreateReservation(
  onError: (message: string) => void,
  onResetSelection: () => void,
) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const mutation = useMutation(
    (data: CreateReservationParams) => createReservation(data),
    {
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries(reservationKeys.list(variables.date));
        queryClient.invalidateQueries(reservationKeys.my);
      },
    }
  );

  const handleBook = async (params: CreateReservationParams) => {
    try {
      const result = await mutation.mutateAsync(params);

      if ('ok' in result && result.ok) {
        navigate('/', { state: { message: '예약이 완료되었습니다!', date: params.date } });
        return;
      }

      const errResult = result as { message?: string };
      onError(errResult.message ?? '예약에 실패했습니다.');
      onResetSelection();
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: { message?: string } }; message?: string };
      const serverMessage = errObj.response?.data?.message ?? errObj.message ?? '예약에 실패했습니다.';
      onError(serverMessage);
      onResetSelection();
    }
  };

  return { handleBook, isLoading: mutation.isLoading };
}
