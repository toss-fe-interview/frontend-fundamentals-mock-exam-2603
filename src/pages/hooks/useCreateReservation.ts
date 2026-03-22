import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createReservation, CreateReservationRequest } from 'pages/remotes';
import axios from 'axios';

export interface CreateReservationMessage {
  type: 'success' | 'error';
  text: string;
}

export function useCreateReservation() {
  const queryClient = useQueryClient();

  const createMutation = useMutation((data: CreateReservationRequest) => createReservation(data), {
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries(['reservations', variables.date]);
      queryClient.invalidateQueries(['myReservations']);
    },
  });

  const handleCreateReservation = async (
    data: CreateReservationRequest
  ): Promise<{ success: boolean; message: CreateReservationMessage }> => {
    try {
      const result = await createMutation.mutateAsync(data);

      if ('ok' in result && result.ok) {
        return {
          success: true,
          message: { type: 'success', text: '예약이 완료되었습니다!' },
        };
      }

      const errResult = result as { message?: string };
      return {
        success: false,
        message: { type: 'error', text: errResult.message ?? '예약에 실패했습니다.' },
      };
    } catch (err: unknown) {
      let serverMessage = '예약에 실패했습니다.';
      if (axios.isAxiosError(err)) {
        const data = err.response?.data as { message?: string } | undefined;
        serverMessage = data?.message ?? serverMessage;
      }
      return {
        success: false,
        message: { type: 'error', text: serverMessage },
      };
    }
  };

  return { createMutation, handleCreateReservation };
}
