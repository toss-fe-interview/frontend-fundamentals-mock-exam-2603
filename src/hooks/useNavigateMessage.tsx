import { createContext, ReactNode, useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';

type NavigateMessageContextType = {
  message: { type: 'success' | 'error'; text: string } | null;
  navigate: (url: string, message?: { type: 'success' | 'error'; text: string }) => void;
  resetNavigateMessage: () => void;
};
const NavigateMessageContext = createContext<NavigateMessageContextType | null>(null);

export const NavigateMessageProvider = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();

  const [message, setMessage] = useState<NavigateMessageContextType['message']>(null);
  const navigateWithMessage = (url: string, message?: NavigateMessageContextType['message']) => {
    navigate(url, { state: { message } });
    if (message) setMessage(message);
  };
  const resetNavigateMessage = () => {
    window.history.replaceState({}, '');
  };
  return (
    <NavigateMessageContext.Provider value={{ message, navigate: navigateWithMessage, resetNavigateMessage }}>
      {children}
    </NavigateMessageContext.Provider>
  );
};

export const useNavigateMessage = () => {
  const context = useContext(NavigateMessageContext);
  if (!context) {
    throw new Error('useNavigateMessage must be used within a NavigateMessageProvider');
  }
  return context;
};
