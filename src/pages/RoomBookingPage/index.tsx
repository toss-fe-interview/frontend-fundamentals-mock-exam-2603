import { css } from '@emotion/react';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { Top, Spacing, Border } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { BackButton } from './BackButton';
import { BookingFilterSection } from './BookingFilterSection';
import { AvailableRoomList } from './AvailableRoomList';

export function RoomBookingPage() {
  return (
    <div css={css`background: ${colors.white}; padding-bottom: 40px;`}>
      <BackButton />
      <Top.Top03 css={css`padding-left: 24px; padding-right: 24px;`}>
        예약하기
      </Top.Top03>

      <Spacing size={24} />

      <ErrorBoundary fallback={<BookingFilterSection.Error />}>
        <Suspense fallback={<BookingFilterSection.Loader />}>
          <BookingFilterSection />
        </Suspense>
      </ErrorBoundary>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <ErrorBoundary fallback={<AvailableRoomList.Error />}>
        <Suspense fallback={<AvailableRoomList.Loader />}>
          <AvailableRoomList />
        </Suspense>
      </ErrorBoundary>

      <Spacing size={24} />
    </div>
  );
}
