import { useState, useEffect } from 'react';

export interface PageMessage {
  type: 'success' | 'error';
  text: string;
}

interface UsePageMessageOptions {
  autoCloseMs?: number; // 자동 종료 시간 (ms), 0이면 자동 종료 안 함
}

export function usePageMessage(options: UsePageMessageOptions = {}) {
  const { autoCloseMs = 0 } = options;
  const [message, setMessage] = useState<PageMessage | null>(null);

  useEffect(() => {
    if (message && autoCloseMs > 0) {
      const timer = setTimeout(() => {
        setMessage(null);
      }, autoCloseMs);
      return () => clearTimeout(timer);
    }
  }, [message, autoCloseMs]);

  const showMessage = (msg: PageMessage) => {
    setMessage(msg);
  };

  const clearMessage = () => {
    setMessage(null);
  };

  return {
    message,
    showMessage,
    clearMessage,
  };
}
