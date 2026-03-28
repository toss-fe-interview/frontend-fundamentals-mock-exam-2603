import './_styles/global.css';
import '_tosslib/sass/app.scss';
import { QueryClientProvider } from '@tanstack/react-query';
import { GlobalPortal, ToastMessage } from '@/app/provider';
import { queryClient } from '@/remotes/query-client';
import { Routes } from 'pages';

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <GlobalPortal.Provider>
        <ToastMessage.Provider>
          <Routes />
        </ToastMessage.Provider>
      </GlobalPortal.Provider>
    </QueryClientProvider>
  );
}
