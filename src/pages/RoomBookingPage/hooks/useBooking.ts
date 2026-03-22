import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { extractErrorMessage } from 'pages/utils';
import { useCreateReservation } from './queries';
import type { BookingFilters } from './useBookingFilters';

export function useBooking(filters: BookingFilters) {
  const navigate = useNavigate();
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const createMutation = useCreateReservation();

  const clearSelection = () => {
    setSelectedRoomId(null);
    setErrorMessage(null);
  };

  const handleBook = async () => {
    if (!selectedRoomId) {
      setErrorMessage('회의실을 선택해주세요.');
      return;
    }

    try {
      const result = await createMutation.mutateAsync({
        roomId: selectedRoomId,
        date: filters.date,
        start: filters.startTime,
        end: filters.endTime,
        attendees: filters.attendees,
        equipment: filters.equipment,
      });

      if (result.ok) {
        navigate('/', { state: { message: '예약이 완료되었습니다!' } });
        return;
      }

      setErrorMessage(result.message ?? '예약에 실패했습니다.');
      setSelectedRoomId(null);
    } catch (err: unknown) {
      setErrorMessage(extractErrorMessage(err, '예약에 실패했습니다.'));
      setSelectedRoomId(null);
    }
  };

  return {
    selectedRoomId,
    setSelectedRoomId,
    errorMessage,
    isBooking: createMutation.isLoading,
    clearSelection,
    handleBook,
  };
}
