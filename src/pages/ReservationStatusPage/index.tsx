import { css } from '@emotion/react';
import { Suspense } from 'react';
import { Navigate, useSearchParams, useLocation } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';
import { Top, Spacing, Border } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { ReservationDatePicker } from './ReservationDatePicker';
import { ReservationTimeline } from './ReservationTimeline';
import { MyReservationList } from './MyReservationList';
import { BookingButton } from './BookingButton';
import { formatDate } from 'pages/utils';

export function ReservationStatusPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();

  if (!searchParams.has('date')) {
    return <DateParamRedirect state={location.state} />;
  }

  return <ReservationStatusPageContent />;
}

function DateParamRedirect({ state }: { state: unknown }) {
  return <Navigate to={`/?date=${formatDate(new Date())}`} replace state={state} />;
}

function ReservationStatusPageContent() {
  return (
    <div css={css`background: ${colors.white}; padding-bottom: 40px;`}>
      <Top.Top03 css={css`padding-left: 24px; padding-right: 24px;`}>
        회의실 예약
      </Top.Top03>

      <Spacing size={24} />

      <ReservationDatePicker />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <ErrorBoundary fallback={<ReservationTimeline.Error />}>
        <Suspense fallback={<ReservationTimeline.Loader />}>
          <ReservationTimeline />
        </Suspense>
      </ErrorBoundary>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <ErrorBoundary fallback={<MyReservationList.Error />}>
        <Suspense fallback={<MyReservationList.Loader />}>
          <MyReservationList />
        </Suspense>
      </ErrorBoundary>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <BookingButton />
      <Spacing size={24} />
    </div>
  );
}
