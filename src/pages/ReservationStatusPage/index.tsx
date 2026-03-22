import { css } from '@emotion/react';
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Top, Spacing, Border, Button } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { formatDate } from '../utils';
import { useRooms } from '../hooks/useRooms';
import { useReservations } from '../hooks/useReservations';
import { useMyReservations } from '../hooks/useMyReservations';
import { DatePicker } from '../components/DatePicker';
import { Timeline } from '../components/Timeline';
import { MyReservationList } from '../components/MyReservationList';
import { MessageBanner } from '../components/MessageBanner';
import type { MessageState } from '../types';

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [date, setDate] = useState(formatDate(new Date()));

  const locationState = location.state as { message?: string } | null;
  const [message, setMessage] = useState<MessageState | null>(
    locationState?.message ? { type: 'success', text: locationState.message } : null
  );

  useEffect(() => {
    if (locationState?.message) {
      window.history.replaceState({}, '');
    }
  }, [locationState]);

  const { rooms, getRoomName } = useRooms();
  const { reservations } = useReservations(date);
  const { myReservations, handleCancel } = useMyReservations();

  const onCancel = async (id: string) => {
    try {
      await handleCancel(id);
      setMessage({ type: 'success', text: '예약이 취소되었습니다.' });
    } catch {
      setMessage({ type: 'error', text: '취소에 실패했습니다.' });
    }
  };

  return (
    <div css={css`background: ${colors.white}; padding-bottom: 40px;`}>
      <Top.Top03 css={css`padding-left: 24px; padding-right: 24px;`}>
        회의실 예약
      </Top.Top03>

      <Spacing size={24} />
      <DatePicker value={date} onChange={setDate} />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <Timeline rooms={rooms} reservations={reservations} />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {message && <MessageBanner type={message.type} message={message.text} />}

      <MyReservationList
        reservations={myReservations}
        getRoomName={getRoomName}
        onCancel={onCancel}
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
