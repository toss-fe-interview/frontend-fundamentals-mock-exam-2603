import { css } from '@emotion/react';
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Top, Spacing, Border, Button, Text } from '_tosslib/components';
import { FixedBottomCTA } from 'shared/FixedBottomCTA';
import { AsyncBoundary } from 'shared/AsyncBoundary';
import { colors } from '_tosslib/constants/colors';
import { ReservationTimeline } from './ReservationTimeline';
import { MyReservationList } from './MyReservationList';
import { formatDate } from 'hooks/useBookingParams';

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
            value={date}
            min={formatDate(new Date())}
            onChange={e => setDate(e.target.value)}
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
        {date && (
          <AsyncBoundary
            loadingFallback={<ReservationTimeline.Loading />}
            errorFallback={({ resetErrorBoundary }) => (
              <div>
                <ReservationTimeline.Error />
                <Spacing size={8} />
                <Button size="small" onClick={resetErrorBoundary}>다시 시도</Button>
              </div>
            )}
          >
            <ReservationTimeline date={date} />
          </AsyncBoundary>
        )}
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

      <AsyncBoundary
        loadingFallback={<MyReservationList.Loading />}
        errorFallback={({ resetErrorBoundary }) => (
          <div>
            <MyReservationList.Error />
            <Spacing size={8} />
            <div css={css`padding: 0 24px;`}>
              <Button size="small" onClick={resetErrorBoundary}>다시 시도</Button>
            </div>
          </div>
        )}
      >
        <MyReservationList setMessage={setMessage} />
      </AsyncBoundary>

      <Spacing size={48} />

      <FixedBottomCTA display="full" onClick={() => navigate('/booking')}>
        예약하기
      </FixedBottomCTA>
    </div>
  );
}
