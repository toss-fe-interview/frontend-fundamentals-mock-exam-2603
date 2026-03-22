import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export interface NavigationMessage {
  type: 'success' | 'error';
  text: string;
}

export function useNavigationMessage(): [NavigationMessage | null, (msg: NavigationMessage | null) => void] {
  const location = useLocation();
  const locationState = location.state as { message?: string } | null;

  const [message, setMessage] = useState<NavigationMessage | null>(
    locationState?.message ? { type: 'success', text: locationState.message } : null
  );

  useEffect(() => {
    if (locationState?.message) {
      window.history.replaceState({}, '');
    }
  }, [locationState]);

  return [message, setMessage];
}
