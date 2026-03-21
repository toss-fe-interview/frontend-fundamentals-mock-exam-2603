import { ReservationStatusPage } from './ReservationStatusPage';
import { RoomBookingPage } from './RoomBookingPage';
import { DateParamGuard } from './DateParamGuard';
import { Route, Routes as ReactRouterRoutes, Navigate } from 'react-router-dom';

export const Routes = () => {
  return (
    <ReactRouterRoutes>
      <Route element={<DateParamGuard />}>
        <Route path="/" element={<ReservationStatusPage />} />
        <Route path="/booking" element={<RoomBookingPage />} />
      </Route>
      <Route path="*" element={<Navigate replace to="/" />} />
    </ReactRouterRoutes>
  );
};
