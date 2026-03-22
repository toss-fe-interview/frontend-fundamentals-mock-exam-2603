import { css } from '@emotion/react';
import { useEffect, useState } from 'react';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

import { Button, Border, Spacing, Text, Top } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { AsyncBoundary } from 'pages/components/AsyncBoundary';
import { MyReservationsSection } from 'pages/components/MyReservationsSection';
import { ReservationTimelineSection } from 'pages/components/ReservationTimelineSection';
import { SectionStatusCard } from 'pages/components/SectionStatusCard';
import { ReservationFeedback } from 'pages/reservation/types';
import { getTodayDateString } from 'pages/reservation/utils';

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedDateParam = searchParams.get('date');
  const selectedDate = selectedDateParam === null ? getTodayDateString() : selectedDateParam;

  const locationState = location.state as { message?: string } | null;
  const [message, setMessage] = useState<ReservationFeedback | null>(null);

  useEffect(() => {
    if (locationState?.message) {
      setMessage({ type: 'success', text: locationState.message });
      navigate({ pathname: location.pathname, search: location.search }, { replace: true, state: null });
    }
  }, [location.pathname, location.search, locationState?.message, navigate]);

  const handleDateChange = (nextDate: string) => {
    const nextSearchParams = new URLSearchParams(searchParams);
    nextSearchParams.set('date', nextDate);
    setSearchParams(nextSearchParams, { replace: true });
  };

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
            onChange={event => handleDateChange(event.target.value)}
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

      {message && (
        <div css={css`padding: 0 24px;`}>
          <div
            css={css`
              padding: 10px 14px; border-radius: 10px;
              background: ${message.type === 'success' ? colors.blue50 : colors.red50};
              display: flex; align-items: center; gap: 8px;
            `}
          >
            <Text
              typography="t7"
              fontWeight="medium"
              color={message.type === 'success' ? colors.blue600 : colors.red500}
            >
              {message.text}
            </Text>
          </div>
          <Spacing size={12} />
        </div>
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
                selectedDate={selectedDate}
                onFeedback={nextMessage => setMessage(nextMessage)}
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
