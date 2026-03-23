import { css } from '@emotion/react';
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Top, Spacing, Border, Button, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { formatDate } from 'pages/utils';
import { useRooms, useReservations, useMyReservations } from 'pages/hooks';
import { DatePicker } from 'pages/components/DatePicker';
import { Timeline } from 'pages/components/Timeline';
import { MessageBanner } from 'pages/components/MessageBanner';
import { MyReservationList } from 'pages/components/MyReservationList';

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as { message?: string; date?: string } | null;
  const [date, setDate] = useState(locationState?.date || formatDate(new Date()));
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    locationState?.message ? { type: 'success', text: locationState.message } : null
  );

  useEffect(() => {
    if (locationState?.message) {
      window.history.replaceState({}, '');
    }
  }, [locationState]);

  const { rooms, getRoomName } = useRooms();
  const { reservations } = useReservations(date);
  const { myReservationList, handleCancel, cancelMessage } = useMyReservations();

  useEffect(() => {
    if (cancelMessage) setMessage(cancelMessage);
  }, [cancelMessage]);

  return (
    <div css={css`background: ${colors.white}; padding-bottom: 40px;`}>
      <Top.Top03 css={css`padding-left: 24px; padding-right: 24px;`}>
        회의실 예약
      </Top.Top03>

      <Spacing size={24} />

      <div css={css`padding: 0 24px;`}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>날짜 선택</Text>
        <Spacing size={16} />
        <DatePicker value={date} onChange={setDate} />
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <div css={css`padding: 0 24px;`}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>예약 현황</Text>
        <Spacing size={16} />
        <Timeline rooms={rooms} reservations={reservations} />
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {message && <MessageBanner type={message.type} text={message.text} />}

      <MyReservationList
        reservations={myReservationList}
        getRoomName={getRoomName}
        onCancel={handleCancel}
      />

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
