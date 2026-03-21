import { createContext, ReactNode, useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';

type NavigateMessageContextType = {
  message: { type: 'success' | 'error'; text: string } | null;
  navigate: (url: string, message?: { type: 'success' | 'error'; text: string }) => void;
  updateMessage: (message: { type: 'success' | 'error'; text: string } | null) => void;
};
const NavigateMessageContext = createContext<NavigateMessageContextType | null>(null);

export const NavigateMessageProvider = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();

  const [message, setMessage] = useState<NavigateMessageContextType['message']>(null);
  const updateMessage: NavigateMessageContextType['updateMessage'] = message => {
    setMessage(message);
  };
  const navigateWithMessage: NavigateMessageContextType['navigate'] = (url, message) => {
    navigate(url, { state: { message } });
    if (message) setMessage(message);
  };

  return (
    <NavigateMessageContext.Provider value={{ message, navigate: navigateWithMessage, updateMessage }}>
      {children}
    </NavigateMessageContext.Provider>
  );
};

export const useNavigateMessageRead = () => {
  const context = useContext(NavigateMessageContext);
  if (!context) {
    throw new Error('useNavigateMessage must be used within a NavigateMessageProvider');
  }
  return { message: context.message };
};

export const useNavigateMessageAction = () => {
  const context = useContext(NavigateMessageContext);
  if (!context) {
    throw new Error('useNavigateMessage must be used within a NavigateMessageProvider');
  }
  return { navigate: context.navigate, updateMessage: context.updateMessage };
};
