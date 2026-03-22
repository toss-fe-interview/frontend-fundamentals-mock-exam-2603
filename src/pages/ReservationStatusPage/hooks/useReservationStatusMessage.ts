import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

type ReservationStatusMessage = {
  type: 'success' | 'error';
  text: string;
};

export function useReservationStatusMessage() {
  const location = useLocation();
  const locationState = location.state as { message?: string } | null;
  const [message, setMessage] = useState<ReservationStatusMessage | null>(
    locationState?.message ? { type: 'success', text: locationState.message } : null
  );

  useEffect(() => {
    if (locationState?.message) {
      window.history.replaceState({}, '');
    }
  }, [locationState]);

  return {
    message,
    showCancelSuccess: () => setMessage({ type: 'success', text: '예약이 취소되었습니다.' }),
    showCancelError: () => setMessage({ type: 'error', text: '취소에 실패했습니다.' }),
  };
}
