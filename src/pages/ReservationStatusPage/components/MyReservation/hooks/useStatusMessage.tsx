import { useState } from 'react';
import { useLocation } from 'react-router-dom';

export type StatusMessage = {
  type: 'success' | 'error';
  text: string;
} | null

type UseStatusMessageProps = {
  successMessage: string;
  errorMessage: string;
};

type AsyncAction = () => Promise<void> | void;

export const useStatusMessage = ({ successMessage, errorMessage }: UseStatusMessageProps) => {
  const location = useLocation();
  const locationState = location.state as { message?: string } | null;
  const [message, setMessage] = useState<StatusMessage>(
    locationState?.message ? { type: 'success', text: locationState.message } : null
  );

  const showSuccess = () => setMessage({ type: 'success', text: successMessage });
  const showError = () => setMessage({ type: 'error', text: errorMessage });

  const trigger = async <T extends AsyncAction>(action: T)  => {
    try {
      await action();
      showSuccess();
    } catch (error) {
      showError();
    }
  }


  return [message, trigger] as const;
};