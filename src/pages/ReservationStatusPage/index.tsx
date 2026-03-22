import { css } from '@emotion/react';
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Top, Spacing, Border, Button } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { useRooms, useReservations, useMyReservations, useCancelReservation, useNotification } from 'pages/hooks';
import { formatDate } from 'pages/utils';
import { DatePicker } from 'pages/components/DatePicker';
import { Timeline } from 'pages/components/Timeline';
import { MyReservations } from 'pages/components/MyReservations';
import { MessageBanner } from 'pages/components/MessageBanner';

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [date, setDate] = useState(formatDate(new Date()));

  const locationState = location.state as { message?: string } | null;
  const { notification: message, notify: setMessage } = useNotification({
    autoDismissMs: 3000,
    initial: locationState?.message ? { type: 'success', text: locationState.message } : null,
  });

  useEffect(() => {
    if (locationState?.message) {
      window.history.replaceState({}, '');
    }
  }, [locationState]);

  const { data: rooms = [] } = useRooms();
  const { data: reservations = [] } = useReservations(date);
  const { data: myReservationList = [] } = useMyReservations();
  const cancelMutation = useCancelReservation();

  const handleCancel = async (id: string) => {
    try {
      await cancelMutation.mutateAsync(id);
      setMessage('success', '예약이 취소되었습니다.');
    } catch {
      setMessage('error', '취소에 실패했습니다.');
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

      {message && <MessageBanner type={message.type} text={message.text} />}

      <MyReservations
        reservations={myReservationList}
        rooms={rooms}
        onCancel={handleCancel}
        isCancelling={cancelMutation.isLoading}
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
