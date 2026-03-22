import { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';

type Message = { type: 'success' | 'error'; text: string } | null;

export const useStatusMessage = () => {
  const location = useLocation();
  const [message, setMessage] = useState<Message>(null);

  useEffect(() => {
    const state = location.state as { message?: string } | null;
    if (state?.message) {
      setMessage({ type: 'success', text: state.message });

      window.history.replaceState({}, '');
    }
  }, [location.state]);

  const showMessage = useCallback((type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
  }, []);

  const clearMessage = useCallback(() => setMessage(null), []);

  return { message, showMessage, clearMessage };
};
