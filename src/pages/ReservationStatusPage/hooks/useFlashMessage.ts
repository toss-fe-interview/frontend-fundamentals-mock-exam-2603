import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export interface FlashMessage {
  type: 'success' | 'error';
  text: string;
}

export function useFlashMessage() {
  const location = useLocation();
  const locationState = isLocationState(location.state) ? location.state : null;

  const [message, setMessage] = useState<FlashMessage | null>(
    locationState?.message ? { type: 'success', text: locationState.message } : null
  );

  useEffect(function clearLocationState() {
    if (locationState?.message) {
      window.history.replaceState({}, '');
    }
  }, [locationState]);

  return { message, setMessage };
}

interface LocationState {
  message?: string;
}

function isLocationState(value: unknown): value is LocationState {
  if (value == null || typeof value !== 'object') {
    return false;
  }
  return 'message' in value;
}
