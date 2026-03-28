import { createContext, ReactNode, useContext, useState } from 'react';

const ToastMessageContext = createContext<ToastMessageContextType | null>(null);

const _ToastMessageProvider = ({ children }: { children: ReactNode }) => {
  const [message, setMessage] = useState<ToastMessageContextType['message']>(null);
  const updateMessage: ToastMessageContextType['updateMessage'] = message => {
    setMessage(message);
  };

  return (
    <ToastMessageContext.Provider value={{ message, updateMessage }}>
      {children}
    </ToastMessageContext.Provider>
  );
};

const _ToastMessageRead = () => {
  const context = useContext(ToastMessageContext);
  if (!context) {
    throw new Error('useToastMessage must be used within a ToastMessageProvider');
  }
  return { message: context.message };
};

const _ToastMessageAction = () => {
  const context = useContext(ToastMessageContext);
  if (!context) {
    throw new Error('useToastMessage must be used within a ToastMessageProvider');
  }
  return { updateMessage: context.updateMessage };
};

export const ToastMessage = {
  Provider: _ToastMessageProvider,
  ConsumerRead: _ToastMessageRead,
  ConsumerAction: _ToastMessageAction,
};

type ToastMessageContextType = {
  message: { type: 'success' | 'error'; text: string } | null;
  updateMessage: (message: { type: 'success' | 'error'; text: string } | null) => void;
};
