import { useState, useCallback, useEffect } from 'react';

export interface NotificationState {
  type: 'success' | 'error';
  text: string;
}

interface UseNotificationOptions {
  autoDismissMs?: number;
  initial?: NotificationState | null;
}

export function useNotification(options: UseNotificationOptions = {}) {
  const [notification, setNotification] = useState<NotificationState | null>(
    options.initial ?? null
  );

  const notify = useCallback((type: 'success' | 'error', text: string) => {
    setNotification({ type, text });
  }, []);

  const clear = useCallback(() => setNotification(null), []);

  useEffect(() => {
    if (notification?.type === 'success' && options.autoDismissMs) {
      const timer = setTimeout(clear, options.autoDismissMs);
      return () => clearTimeout(timer);
    }
  }, [notification, options.autoDismissMs, clear]);

  return { notification, notify, clear } as const;
}
