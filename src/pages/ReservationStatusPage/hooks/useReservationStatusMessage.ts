import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export interface StatusMessage {
  type: 'success' | 'error';
  text: string;
}

function getRouteMessage(state: unknown) {
  if (!state || typeof state !== 'object') {
    return undefined;
  }

  const routeMessage = (state as Record<string, unknown>).message;

  return typeof routeMessage === 'string' ? routeMessage : undefined;
}

function removeRouteMessage(state: unknown) {
  if (!state || typeof state !== 'object') {
    return null;
  }

  const { message: _, ...restState } = state as Record<string, unknown>;

  return Object.keys(restState).length > 0 ? restState : null;
}

export function useReservationStatusMessage() {
  const location = useLocation();
  const navigate = useNavigate();
  const routeMessage = getRouteMessage(location.state);
  const [message, setMessage] = useState<StatusMessage | null>(() =>
    routeMessage ? { type: 'success', text: routeMessage } : null
  );

  useEffect(() => {
    if (!routeMessage) {
      return;
    }

    setMessage({ type: 'success', text: routeMessage });
    navigate(
      {
        pathname: location.pathname,
        search: location.search,
        hash: location.hash,
      },
      {
        replace: true,
        state: removeRouteMessage(location.state),
      }
    );
  }, [location.hash, location.pathname, location.search, location.state, navigate, routeMessage]);

  return {
    message,
    setSuccessMessage: (text: string) => setMessage({ type: 'success', text }),
    setErrorMessage: (text: string) => setMessage({ type: 'error', text }),
  };
}
