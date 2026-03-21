import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createReservation, CreateReservationRequest } from 'pages/remotes';
import { CreateReservationForm } from 'pages/RoomBookingPage/hooks/use-reservation-filters';

type UseCreateReservationParams = {
  form: CreateReservationForm;
  selectedRoomId: string | null;
  resetSelectedRoom: () => void;
};

export const useCreateReservation = ({ form, selectedRoomId, resetSelectedRoom }: UseCreateReservationParams) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const createMutation = useMutation((data: CreateReservationRequest) => createReservation(data), {
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries(['reservations', variables.date]);
      queryClient.invalidateQueries(['myReservations']);
    },
  });

  const clearBookingState = () => {
    setErrorMessage(null);
    resetSelectedRoom();
  };

  const handleBook = async () => {
    if (!selectedRoomId) {
      setErrorMessage('회의실을 선택해주세요.');
      return;
    }
    if (!form.start || !form.end) {
      setErrorMessage('시작 시간과 종료 시간을 선택해주세요.');
      return;
    }

    try {
      const result = await createMutation.mutateAsync({
        roomId: selectedRoomId,
        ...form,
      });

      if ('ok' in result && result.ok) {
        navigate('/', { state: { message: '예약이 완료되었습니다!' } });
        return;
      }

      const errResult = result as { message?: string };
      setErrorMessage(errResult.message ?? '예약에 실패했습니다.');
      resetSelectedRoom();
    } catch (err: unknown) {
      let serverMessage = '예약에 실패했습니다.';

      if (axios.isAxiosError(err)) {
        const data = err.response?.data as { message?: string } | undefined;
        serverMessage = data?.message ?? serverMessage;
      }

      setErrorMessage(serverMessage);
      resetSelectedRoom();
    }
  };

  return {
    errorMessage,
    clearBookingState,
    handleBook,
    isLoading: createMutation.isLoading,
  };
};
