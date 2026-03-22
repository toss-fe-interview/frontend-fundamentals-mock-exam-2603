import { css } from '@emotion/react';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { Button, Border, Spacing, Text, Top } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { AsyncBoundary } from 'pages/components/AsyncBoundary';
import { FeedbackBanner } from 'pages/components/FeedbackBanner';
import { MyReservationsSection } from 'pages/components/MyReservationsSection';
import { ReservationTimelineSection } from 'pages/components/ReservationTimelineSection';
import { SectionStatusCard } from 'pages/components/SectionStatusCard';
import { useReservationDateState } from 'pages/reservation/hooks/useReservationDateState';
import { ReservationFeedback } from 'pages/reservation/types';
import { getTodayDateString } from 'pages/reservation/utils';

interface ReservationRouteState {
  message?: string;
}

export function ReservationStatusPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { selectedDate, setSelectedDate } = useReservationDateState();
  const [feedback, setFeedback] = useState<ReservationFeedback | null>(null);
  const locationState = location.state as ReservationRouteState | null;

  useEffect(() => {
    if (!locationState?.message) {
      return;
    }

    setFeedback({ type: 'success', text: locationState.message });
    navigate(
      { pathname: location.pathname, search: location.search },
      { replace: true, state: null }
    );
  }, [location.pathname, location.search, locationState?.message, navigate]);

  return (
    <div css={css`background: ${colors.white}; padding-bottom: 40px;`}>
      <Top.Top03 css={css`padding-left: 24px; padding-right: 24px;`}>
        회의실 예약
      </Top.Top03>

      <Spacing size={24} />

      <div css={css`padding: 0 24px;`}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          날짜 선택
        </Text>
        <Spacing size={16} />
        <div css={css`display: flex; flex-direction: column; gap: 6px;`}>
          <input
            type="date"
            value={selectedDate}
            min={getTodayDateString()}
            onChange={event => setSelectedDate(event.target.value)}
            aria-label="날짜"
            css={css`
              box-sizing: border-box; font-size: 16px; font-weight: 500; line-height: 1.5; height: 48px;
              background-color: ${colors.grey50}; border-radius: 12px; color: ${colors.grey800};
              width: 100%; border: 1px solid ${colors.grey200}; padding: 0 16px; outline: none;
              transition: border-color 0.15s; &:focus { border-color: ${colors.blue500}; }
            `}
          />
        </div>
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <div css={css`padding: 0 24px;`}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 현황
        </Text>
        <Spacing size={16} />

        <QueryErrorResetBoundary>
          {({ reset }) => (
            <AsyncBoundary
              onReset={reset}
              resetKeys={[selectedDate]}
              rejectedFallback={({ resetErrorBoundary }) => (
                <SectionStatusCard
                  tone="error"
                  message="예약 현황을 불러오지 못했습니다."
                  onRetry={resetErrorBoundary}
                />
              )}
              pendingFallback={
                <SectionStatusCard
                  tone="loading"
                  message="예약 현황을 불러오는 중입니다."
                />
              }
            >
              <ReservationTimelineSection selectedDate={selectedDate} />
            </AsyncBoundary>
          )}
        </QueryErrorResetBoundary>
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {feedback && (
        <>
          <FeedbackBanner feedback={feedback} />
          <Spacing size={12} />
        </>
      )}

      <div css={css`padding: 0 24px;`}>
        <QueryErrorResetBoundary>
          {({ reset }) => (
            <AsyncBoundary
              onReset={reset}
              rejectedFallback={({ resetErrorBoundary }) => (
                <SectionStatusCard
                  tone="error"
                  message="내 예약을 불러오지 못했습니다."
                  onRetry={resetErrorBoundary}
                />
              )}
              pendingFallback={
                <SectionStatusCard
                  tone="loading"
                  message="내 예약을 불러오는 중입니다."
                />
              }
            >
              <MyReservationsSection
                visibleDate={selectedDate}
                onFeedback={nextFeedback => setFeedback(nextFeedback)}
              />
            </AsyncBoundary>
          )}
        </QueryErrorResetBoundary>
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <div css={css`padding: 0 24px;`}>
        <Button display="full" onClick={() => navigate('/booking')}>
          예약하기
        </Button>
      </div>
      <Spacing size={24} />
    </div>
  );
}
