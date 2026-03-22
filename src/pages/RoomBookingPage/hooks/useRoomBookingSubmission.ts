import axios from 'axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { createReservation } from 'features/reservation/api/reservationApi';
import { CreateReservationInput } from 'features/reservation/types';
import { SubmitRoomBookingInput } from '../types';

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
    filters,
    selectedRoomId,
    setSubmissionError,
    clearSelectedRoom,
  }: SubmitRoomBookingInput) => {
    if (!selectedRoomId) {
      setSubmissionError('회의실을 선택해주세요.');
      return;
    }

    if (!filters.startTime || !filters.endTime) {
      setSubmissionError('시작 시간과 종료 시간을 선택해주세요.');
      return;
    }

    const booking: CreateReservationInput = {
      roomId: selectedRoomId,
      date: filters.date,
      start: filters.startTime,
      end: filters.endTime,
      attendees: filters.attendees,
      equipment: filters.equipment,
    };

    try {
      const result = await createMutation.mutateAsync(booking);

      if ('ok' in result && result.ok) {
        navigate('/', { state: { message: '예약이 완료되었습니다!' } });
        return;
      }

      setSubmissionError(result.message ?? '예약에 실패했습니다.');
      clearSelectedRoom();
    } catch (error: unknown) {
      let serverMessage = '예약에 실패했습니다.';

      if (axios.isAxiosError(error)) {
        const data = error.response?.data as { message?: string } | undefined;
        serverMessage = data?.message ?? serverMessage;
      }

      setSubmissionError(serverMessage);
      clearSelectedRoom();
    }
  };

  return {
    isSubmitting: createMutation.isLoading,
    submitRoomBooking,
  };
}
