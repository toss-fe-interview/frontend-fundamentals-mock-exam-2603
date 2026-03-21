import normalize from 'emotion-normalize';
import { css, Global } from '@emotion/react';
import { Suspense, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GlobalPortal } from './GlobalPortal';
import { Loader } from 'pages/components/Loader';
import { ErrorBoundary } from 'pages/components/ErrorBoundary';

import '_tosslib/sass/app.scss';
import { PageLayout } from 'pages/PageLayout';
import { Routes } from 'pages/Routes';

export default function App() {
  const navigate = useNavigate();
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <GlobalPortal.Provider>
        <Global
          styles={css`
            ${normalize}
            h1, h2, h3, h4, h5, h6 {
              font-size: 1em;
              font-weight: normal;
              margin: 0; /* or '0 0 1em' if you're so inclined */
            }
          `}
        />
        <ErrorBoundary onReset={() => navigate('/')}>
          <Suspense fallback={<Loader />}>
            <PageLayout>
              <Routes />
            </PageLayout>
          </Suspense>
        </ErrorBoundary>
      </GlobalPortal.Provider>
    </QueryClientProvider>
  );
}
