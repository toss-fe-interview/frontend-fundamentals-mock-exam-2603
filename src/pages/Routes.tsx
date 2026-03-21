import { ReservationStatusPage } from './ReservationStatusPage';
import { RoomBookingPage } from './RoomBookingPage';
import { Route, Routes as ReactRouterRoutes, Navigate, Outlet, useSearchParams, useLocation } from 'react-router-dom';
import { formatDate } from 'pages/utils';

function DateParamGuard() {
  const [searchParams] = useSearchParams();
  const location = useLocation();

  if (!searchParams.has('date')) {
    const params = new URLSearchParams(searchParams);
    params.set('date', formatDate(new Date()));
    return <Navigate to={`${location.pathname}?${params}`} replace state={location.state} />;
  }

  return <Outlet />;
}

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
