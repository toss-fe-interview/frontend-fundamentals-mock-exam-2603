import { pages } from '@/constants';
import { ReservationStatusPage } from '@/pages/ReservationStatusPage';
import { RoomBookingPage } from '@/pages/RoomBookingPage';
import { Route, Routes as ReactRouterRoutes, Navigate } from 'react-router-dom';

export const Routes = () => {
  return (
    <ReactRouterRoutes>
      <Route path={pages.unknown} element={<Navigate replace to={pages.reservation.status} />} />
      <Route path={pages.reservation.status} element={<ReservationStatusPage />} />
      <Route path={pages.reservation.booking} element={<RoomBookingPage />} />
    </ReactRouterRoutes>
  );
};
