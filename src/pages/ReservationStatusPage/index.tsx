import { css } from '@emotion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Top, Spacing, Border, Button } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { formatDate } from 'pages/utils';
import { useReservations, useRooms } from 'pages/hooks/queries';
import { useMyReservations } from './hooks/queries';
import { useLocationMessage } from './hooks/useLocationMessage';
import { useCancellation } from './hooks/useCancellation';
import { DatePickerSection } from './components/DatePickerSection';
import { ReservationTimeline } from './components/ReservationTimeline';
import { MyReservationList } from './components/MyReservationList';
import { MessageBanner } from 'pages/components/MessageBanner';

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const [date, setDate] = useState(formatDate(new Date()));
  const { message, setMessage } = useLocationMessage();
  const { handleCancel } = useCancellation(setMessage);

  const { data: rooms = [] } = useRooms();
  const { data: reservations = [] } = useReservations(date);
  const { data: myReservationList = [] } = useMyReservations();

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

      <DatePickerSection date={date} onDateChange={setDate} />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <ReservationTimeline rooms={rooms} reservations={reservations} />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {message && <MessageBanner type={message.type} text={message.text} />}

      <MyReservationList reservations={myReservationList} rooms={rooms} onCancel={handleCancel} />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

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
