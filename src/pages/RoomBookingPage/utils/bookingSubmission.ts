import axios from 'axios';

type BookingSubmitValidationInput = {
  endTime: string;
  selectedRoomId: string | null;
  startTime: string;
};

export const getBookingSubmitValidationError = ({
  endTime,
  selectedRoomId,
  startTime,
}: BookingSubmitValidationInput) => {
  if (!selectedRoomId) {
    return '회의실을 선택해주세요.';
  }

  if (!startTime || !endTime) {
    return '시작 시간과 종료 시간을 선택해주세요.';
  }

  return null;
};

export const getBookingSubmitErrorMessage = (error: unknown) => {
  const fallbackMessage = '예약에 실패했습니다.';

  if (!axios.isAxiosError(error)) {
    return fallbackMessage;
  }

  const data = error.response?.data as { message?: string } | undefined;
  return data?.message ?? fallbackMessage;
};
