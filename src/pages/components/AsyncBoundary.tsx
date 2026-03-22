import { ReactNode, Suspense } from 'react';
import { ErrorBoundary, FallbackProps } from 'react-error-boundary';

interface AsyncBoundaryProps {
  children: ReactNode;
  pendingFallback: NonNullable<ReactNode> | null;
  rejectedFallback: (props: FallbackProps) => ReactNode;
  onReset?: () => void;
  resetKeys?: unknown[];
}

export function AsyncBoundary({
  children,
  pendingFallback,
  rejectedFallback,
  onReset,
  resetKeys,
}: AsyncBoundaryProps) {
  return (
    <ErrorBoundary
      onReset={() => onReset?.()}
      resetKeys={resetKeys}
      fallbackRender={rejectedFallback}
    >
      <Suspense fallback={pendingFallback}>{children}</Suspense>
    </ErrorBoundary>
  );
}
