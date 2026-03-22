import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

type Message = { type: 'success' | 'error'; text: string };

export function useLocationMessage() {
  const location = useLocation();
  const locationState = location.state as { message?: string } | null;

  const [message, setMessage] = useState<Message | null>(
    locationState?.message ? { type: 'success', text: locationState.message } : null
  );

  useEffect(() => {
    if (locationState?.message) {
      window.history.replaceState({}, '');
    }
  }, [locationState]);

  return { message, setMessage };
}
