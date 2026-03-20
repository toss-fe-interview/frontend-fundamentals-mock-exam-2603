import { css } from '@emotion/react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Border, Button, Spacing, Text, Top } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { formatDate } from 'utils/date';
import { useCancelReservation, useMyReservations, useReservationsByDate, useRooms } from '../../hooks/useReservations';
import { MessageBanner } from '../components/MessageBanner';
import { MyReservationList } from '../components/MyReservationList';
import { Timeline } from '../components/Timeline';

const pageCss = css`
  background: ${colors.white};
  padding-bottom: 40px;
`;
const paddingCss = css`
  padding: 0 24px;
`;
const topCss = css`
  padding-left: 24px;
  padding-right: 24px;
`;
const inputCss = css`
  height: 48px;
  width: 100%;
  border: 1px solid ${colors.grey200};
  border-radius: 12px;
  padding: 0 16px;
`;

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [date, setDate] = useState(formatDate(new Date()));
  const locationState = location.state as { message?: string } | null;
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    locationState?.message ? { type: 'success', text: locationState.message } : null
  );
  useEffect(() => {
    if (locationState?.message) window.history.replaceState({}, '');
  }, [locationState]);
  const { data: rooms = [] } = useRooms();
  const { data: reservations = [] } = useReservationsByDate(date);
  const { data: myReservationList = [] } = useMyReservations();
  const cancelMutation = useCancelReservation();
  const handleCancel = async (id: string) => {
    try {
      await cancelMutation.mutateAsync(id);
      setMessage({ type: 'success', text: '예약이 취소되었습니다.' });
    } catch {
      setMessage({ type: 'error', text: '취소에 실패했습니다.' });
    }
  };
  return (
    <div css={pageCss}>
      <Top.Top03 css={topCss}>회의실 예약</Top.Top03>
      <Spacing size={24} />
      <div css={paddingCss}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          날짜 선택
        </Text>
        <Spacing size={16} />
        <input
          type="date"
          value={date}
          min={formatDate(new Date())}
          onChange={e => setDate(e.target.value)}
          aria-label="날짜"
          css={inputCss}
        />
      </div>
      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />
      <div css={paddingCss}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 현황
        </Text>
        <Spacing size={16} />
        <Timeline rooms={rooms} reservations={reservations} />
      </div>
      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />
      <MessageBanner message={message} />
      <MyReservationList reservations={myReservationList} rooms={rooms} onCancel={handleCancel} />
      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />
      <div css={paddingCss}>
        <Button display="full" onClick={() => navigate('/booking')}>
          예약하기
        </Button>
      </div>
      <Spacing size={24} />
    </div>
  );
}
