import { css } from '@emotion/react';
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Top, Spacing, Border, Button, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { TODAY } from './utils/formatDate';
import { DatePicker } from './components/DatePicker';
import { ReservationTimeLine } from './components/ReservationTimeLine';
import { MyReservation } from './components/MyReservation';

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [date, setDate] = useState(TODAY);

  const locationState = location.state as { message?: string } | null;

  useEffect(() => {
    if (locationState?.message) {
      window.history.replaceState({}, '');
    }
  }, [locationState]);

  return (
    <div
      css={css`
        background: ${colors.white};
        padding-bottom: 40px;
      `}
    >
      <Top.Top03
        css={css`
          padding-left: 24px;
          padding-right: 24px;
        `}
      >
        회의실 예약
      </Top.Top03>
      <Spacing size={24} />
      {/* 날짜 선택 */}
      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          날짜 선택
        </Text>
        <Spacing size={16} />
        <DatePicker value={date} onChange={setDate} />
      </div>
      <Diver />
      {/* 예약 현황 타임라인 */}
      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 현황
        </Text>
        <Spacing size={16} />
        {/* 회의실별 타임라인 */}
        <ReservationTimeLine date={date} />
      </div>
      <Diver />
      {/* 내 예약 현황 */}
      <MyReservation />
      <Diver />
      {/* 예약하기 버튼 */}
      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <Button display="full" onClick={() => navigate('/booking')}>
          예약하기
        </Button>
      </div>
      <Spacing size={24} />
    </div>
  );
}

const Diver = () =>
    <>
      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />
    </>
