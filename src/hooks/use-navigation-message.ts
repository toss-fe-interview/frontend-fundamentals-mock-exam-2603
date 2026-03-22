import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';

export interface NavigationMessage {
  type: 'success' | 'error';
  text: string;
}

let currentMessage: NavigationMessage | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return currentMessage;
}

function setGlobalMessage(msg: NavigationMessage | null) {
  currentMessage = msg;
  listeners.forEach(l => l());
}

export function useNavigationMessage(): [NavigationMessage | null, (msg: NavigationMessage | null) => void] {
  const location = useLocation();
  const locationState = location.state as { message?: string } | null;

  useEffect(() => {
    if (locationState?.message) {
      setGlobalMessage({ type: 'success', text: locationState.message });
      window.history.replaceState({}, '');
    }
  }, [locationState]);

  const message = useSyncExternalStore(subscribe, getSnapshot);
  const setMessage = useCallback((msg: NavigationMessage | null) => setGlobalMessage(msg), []);

  return [message, setMessage];
}
