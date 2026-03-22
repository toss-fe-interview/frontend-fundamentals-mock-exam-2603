import { Suspense } from 'react';
import { Route, Routes as ReactRouterRoutes, Navigate } from 'react-router-dom';
import { ReservationStatusPage } from './ReservationStatusPage';
import { RoomBookingPage } from './RoomBookingPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PageSkeleton } from './components/PageSkeleton';

function withBoundaries(element: React.ReactElement) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageSkeleton />}>
        {element}
      </Suspense>
    </ErrorBoundary>
  );
}

export const Routes = () => {
  return (
    <ReactRouterRoutes>
      <Route path="/" element={withBoundaries(<ReservationStatusPage />)} />
      <Route path="/booking" element={withBoundaries(<RoomBookingPage />)} />
      <Route path="*" element={<Navigate replace to="/" />} />
    </ReactRouterRoutes>
  );
};
