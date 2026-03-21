import { pages } from 'constants/index';
import { ReservationStatusPage } from './ReservationStatusPage';
import { RoomBookingPage } from './RoomBookingPage';
import { Route, Routes as ReactRouterRoutes, Navigate } from 'react-router-dom';
import { NavigateMessageProvider } from '@/hooks';

export const Routes = () => {
  return (
    <NavigateMessageProvider>
      <ReactRouterRoutes>
        <Route path={pages.reservation.status} element={<ReservationStatusPage />} />
        <Route path={pages.reservation.booking} element={<RoomBookingPage />} />
        <Route path="*" element={<Navigate replace to={pages.reservation.status} />} />
      </ReactRouterRoutes>
    </NavigateMessageProvider>
  );
};
