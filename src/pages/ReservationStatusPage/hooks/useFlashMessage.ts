import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export interface FlashMessage {
  type: 'success' | 'error';
  text: string;
}

// TODO: 고민포인트, 이거 너무 과도한 추상화인가? , 로직을 숨기고 싶어서 추상환것일까?
// location state 에서 전달되는 메시지를 가공하기 위한 부가적인 로직들이 있어서 
// 이를 관리하는 로직은 숨기고 message 와 메시지 변경만 관리하고 싶었는데,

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
