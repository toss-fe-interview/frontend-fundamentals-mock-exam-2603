import { css } from '@emotion/react';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Border, Button, Spacing, Top } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { formatDate } from '_tosslib/utils/date-utils';
import DateSelect from './features/date-select/DateSelect';
import MessageBanner from './features/message-banner/MessageBanner';
import MyReservations from './features/my-reservations/MyReservations';
import ReservationStatus from './features/reservation-status/ReservationStatus';

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [date, setDate] = useState(formatDate(new Date()));

  const messageFromLocation = useMemo(() => {
    const state = location.state as { message?: string } | null;
    return state?.message ?? new URLSearchParams(location.search).get('message');
  }, [location.search, location.state]);
  const [successMessage, setSuccessMessage] = useState<string | null>(messageFromLocation);

  useEffect(() => {
    if (messageFromLocation) {
      setSuccessMessage(messageFromLocation);
    }
  }, [messageFromLocation]);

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

      {successMessage && <MessageBanner type="success" text={successMessage} />}

      <DateSelect date={date} setDate={setDate} />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <ReservationStatus date={date} />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <MyReservations />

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
