import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

interface Message {
  type: 'success' | 'error';
  text: string;
}

export function useStatusMessage() {
  const location = useLocation();
  const locationState = location.state as { message?: string } | null;

  const [message, setMessage] = useState<Message | null>(() => {
    if (locationState?.message) {
      window.history.replaceState({}, '');
      return { type: 'success', text: locationState.message };
    }

    return null;
  });

  const showSuccess = (text: string) => setMessage({ type: 'success', text });
  const showError = (text: string) => setMessage({ type: 'error', text });

  return { message, showSuccess, showError };
}
