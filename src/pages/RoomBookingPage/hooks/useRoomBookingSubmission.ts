import axios from 'axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { createReservation } from 'features/reservation/api/reservationApi';
import { CreateReservationInput } from 'features/reservation/types';

interface SubmitRoomBookingParams {
  booking: CreateReservationInput;
  selectedRoomId: string | null;
  setErrorMessage: (message: string | null) => void;
  clearSelectedRoom: () => void;
}

export function useRoomBookingSubmission() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const createMutation = useMutation((data: CreateReservationInput) => createReservation(data), {
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries(['reservations', variables.date]);
      queryClient.invalidateQueries(['myReservations']);
    },
  });

  const submitRoomBooking = async ({
    booking,
    selectedRoomId,
    setErrorMessage,
    clearSelectedRoom,
  }: SubmitRoomBookingParams) => {
    if (!selectedRoomId) {
      setErrorMessage('회의실을 선택해주세요.');
      return;
    }

    if (!booking.start || !booking.end) {
      setErrorMessage('시작 시간과 종료 시간을 선택해주세요.');
      return;
    }

    try {
      const result = await createMutation.mutateAsync(booking);

      if ('ok' in result && result.ok) {
        navigate('/', { state: { message: '예약이 완료되었습니다!' } });
        return;
      }

      setErrorMessage(result.message ?? '예약에 실패했습니다.');
      clearSelectedRoom();
    } catch (error: unknown) {
      let serverMessage = '예약에 실패했습니다.';

      if (axios.isAxiosError(error)) {
        const data = error.response?.data as { message?: string } | undefined;
        serverMessage = data?.message ?? serverMessage;
      }

      setErrorMessage(serverMessage);
      clearSelectedRoom();
    }
  };

  return {
    isSubmitting: createMutation.isLoading,
    submitRoomBooking,
  };
}
