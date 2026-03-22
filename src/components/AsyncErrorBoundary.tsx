import { ReactNode, Suspense } from 'react';
import { ErrorBoundary } from './ErrorBoundary';

interface AsyncErrorBoundaryProps {
  children: ReactNode;
  pendingFallback: ReactNode;
  rejectedFallback: (props: { error: Error; reset: () => void }) => ReactNode;
  resetKeys?: unknown[];
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

export function AsyncErrorBoundary({
  children,
  pendingFallback,
  rejectedFallback,
  resetKeys,
  onError,
}: AsyncErrorBoundaryProps) {
  return (
    <ErrorBoundary fallback={rejectedFallback} resetKeys={resetKeys} onError={onError}>
      <Suspense fallback={pendingFallback}>
        {children}
      </Suspense>
    </ErrorBoundary>
  );
}
