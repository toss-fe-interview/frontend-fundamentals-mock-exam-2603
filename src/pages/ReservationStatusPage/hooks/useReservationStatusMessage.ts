import { useEffect, useState } from 'react';

export interface StatusMessage {
  type: 'success' | 'error';
  text: string;
}

export function useReservationStatusMessage(routeMessage?: string) {
  const [message, setMessage] = useState<StatusMessage | null>(() =>
    routeMessage ? { type: 'success', text: routeMessage } : null
  );

  useEffect(() => {
    if (!routeMessage) {
      return;
    }

    setMessage({ type: 'success', text: routeMessage });
    window.history.replaceState({}, '');
  }, [routeMessage]);

  return {
    message,
    setSuccessMessage: (text: string) => setMessage({ type: 'success', text }),
    setErrorMessage: (text: string) => setMessage({ type: 'error', text }),
  };
}
