import { css } from '@emotion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Top, Spacing, Border, Button } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { DateField } from './components/DateField';
import { ReservationTimeline } from './components/ReservationTimeline';
import { MessageBanner } from './components/MessageBanner';
import { MyReservationList } from './components/MyReservationList';
import { formatDate } from 'utils/format';
import { useFlashMessage } from './hooks/useFlashMessage';

const TODAY = formatDate(new Date());

export function ReservationStatusPage() {
  const navigate = useNavigate();

  const [date, setDate] = useState(TODAY);

  const { message, setMessage } = useFlashMessage();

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

      <DateField label="날짜 선택" value={date} onValueChange={setDate} min={TODAY} />
      <Divider />

      <ReservationTimeline label="예약 현황" date={date} />
      <Divider />

      {message != null ? (
        <MessageBanner message={message.text} variant={message.type} />
      ) : null}

      <MyReservationList
        label="내 예약"
        onCancelSuccess={() => setMessage({ type: 'success', text: '예약이 취소되었습니다.' })}
        onCancelError={() => setMessage({ type: 'error', text: '취소에 실패했습니다.' })}
      />
      <Divider />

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

function Divider() {
  return (
    <>
      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />
    </>
  );
}
