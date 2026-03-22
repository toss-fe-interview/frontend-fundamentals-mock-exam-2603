import { css } from '@emotion/react';
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Top, Spacing, Border, Button, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { formatDate } from 'utils/date';
import { MessageBanner } from 'components/MessageBanner';
import { AsyncErrorBoundary } from 'components/AsyncErrorBoundary';
import {
  DateSelector,
  ReservationTimeline,
  MyReservationList,
  MyReservationCount,
  TimelineSkeleton,
  MyReservationListSkeleton,
} from './components';

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [date, setDate] = useState(formatDate(new Date()));

  const locationState = location.state as { message?: string } | null;
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    locationState?.message ? { type: 'success', text: locationState.message } : null
  );

  useEffect(() => {
    if (locationState?.message) {
      window.history.replaceState({}, '');
    }
  }, [locationState]);

  return (
    <div css={containerStyle}>
      <Top.Top03 css={topPaddingStyle}>회의실 예약</Top.Top03>

      <Spacing size={24} />

      {/* 날짜 선택 */}
      <div css={sectionStyle}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          날짜 선택
        </Text>
        <Spacing size={16} />
        <DateSelector date={date} onDateChange={setDate} />
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {/* 예약 현황 타임라인 */}
      <div css={sectionStyle}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 현황
        </Text>
        <Spacing size={16} />

        <AsyncErrorBoundary
          pendingFallback={<TimelineSkeleton />}
          rejectedFallback={({ error, reset }) => <ErrorFallback message={error.message} onRetry={reset} />}
          resetKeys={[date]}
        >
          <ReservationTimeline date={date} />
        </AsyncErrorBoundary>
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {/* 메시지 배너 */}
      {message && (
        <div css={sectionStyle}>
          <MessageBanner message={message} />
          <Spacing size={12} />
        </div>
      )}

      {/* 내 예약 목록 */}
      <div css={sectionStyle}>
        <div css={sectionHeaderStyle}>
          <Text typography="t5" fontWeight="bold" color={colors.grey900}>
            내 예약
          </Text>
          <AsyncErrorBoundary pendingFallback={null} rejectedFallback={() => null}>
            <MyReservationCount />
          </AsyncErrorBoundary>
        </div>
        <Spacing size={16} />

        <AsyncErrorBoundary
          pendingFallback={<MyReservationListSkeleton />}
          rejectedFallback={({ error, reset }) => <ErrorFallback message={error.message} onRetry={reset} />}
        >
          <MyReservationList onMessage={setMessage} />
        </AsyncErrorBoundary>
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {/* 예약하기 버튼 */}
      <div css={sectionStyle}>
        <Button display="full" onClick={() => navigate('/booking')}>
          예약하기
        </Button>
      </div>
      <Spacing size={24} />
    </div>
  );
}

function ErrorFallback({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div css={errorFallbackStyle}>
      <Text typography="t6" color={colors.grey600}>
        데이터를 불러오지 못했습니다.
      </Text>
      <Text typography="t7" color={colors.grey400}>
        {message}
      </Text>
      <Spacing size={12} />
      <Button size="small" style="weak" onClick={onRetry}>
        다시 시도
      </Button>
    </div>
  );
}

const containerStyle = css`
  background: ${colors.white};
  padding-bottom: 40px;
`;

const topPaddingStyle = css`
  padding-left: 24px;
  padding-right: 24px;
`;

const sectionStyle = css`
  padding: 0 24px;
`;

const sectionHeaderStyle = css`
  display: flex;
  align-items: baseline;
  gap: 6px;
`;

const errorFallbackStyle = css`
  padding: 40px 0;
  text-align: center;
  background: ${colors.grey50};
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
`;
