import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreateReservationMutation } from './useCreateReservationMutation';
import { getBookingSubmitErrorMessage, getBookingSubmitValidationError } from '../utils/bookingSubmission';

type Params = {
  attendees: number;
  date: string;
  endTime: string;
  equipment: string[];
  onResetSelection: () => void;
  selectedRoomId: string | null;
  startTime: string;
};

export const useBookingSubmission = ({
  attendees,
  date,
  endTime,
  equipment,
  onResetSelection,
  selectedRoomId,
  startTime,
}: Params) => {
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { createReservation, isPending } = useCreateReservationMutation();

  const clearErrorMessage = () => {
    setErrorMessage(null);
  };

  const handleBook = async () => {
    const submitValidationError = getBookingSubmitValidationError({
      endTime,
      selectedRoomId,
      startTime,
    });

    if (submitValidationError) {
      setErrorMessage(submitValidationError);
      return;
    }

    const roomId = selectedRoomId;

    if (!roomId) {
      return;
    }

    try {
      const result = await createReservation({
        roomId,
        date,
        start: startTime,
        end: endTime,
        attendees,
        equipment,
      });

      if ('ok' in result && result.ok) {
        navigate('/', { state: { message: '예약이 완료되었습니다!' } });
        return;
      }

      const errResult = result as { message?: string };
      setErrorMessage(errResult.message ?? '예약에 실패했습니다.');
      onResetSelection();
    } catch (error: unknown) {
      setErrorMessage(getBookingSubmitErrorMessage(error));
      onResetSelection();
    }
  };

  return {
    clearErrorMessage,
    errorMessage,
    handleBook,
    isPending,
  };
};
