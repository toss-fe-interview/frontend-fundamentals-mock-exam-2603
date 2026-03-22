import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { css } from '@emotion/react';
import { Top, Spacing, Border, Button, Text, Banner } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';

import useReservationParams from './hooks/useReservationParams';
import { useStatusMessage } from './hooks/useStatusMessage';
import useReservationQueries from './queries/useReservationQueries';

import { MyReservationList } from 'pages/components/MyReservationList';
import { Timeline } from 'pages/components/Timeline';
import { DatePicker } from 'pages/components/DatePicker';

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const [activeReservation, setActiveReservation] = useState<string | null>(null);

  const { params, updateDateISO } = useReservationParams();
  const { message, showMessage, clearMessage } = useStatusMessage();
  const { rooms, reservations, myReservations, cancel, isLoading } = useReservationQueries(params);

  const handleCancel = async (id: string) => {
    try {
      await cancel(id);
      showMessage('success', '예약이 성공적으로 취소되었습니다.');
    } catch {
      showMessage('error', '예약 취소에 실패했습니다.');
    }
  };

  return (
    <div
      css={css`
        background: ${colors.white};
        padding-bottom: 40px;
      `}
    >
      <Top.Top03
        css={css`
          padding: 0 24px;
        `}
      >
        회의실 예약
      </Top.Top03>
      <Spacing size={24} />

      <DatePicker value={params.dateISO} onChange={updateDateISO} />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <section
        css={css`
          padding: 0 24px;
        `}
      >
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 현황
        </Text>
        <Spacing size={16} />
        <Timeline
          rooms={rooms}
          reservations={reservations}
          activeId={activeReservation}
          onToggleActive={setActiveReservation}
        />
      </section>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {message && (
        <div
          css={css`
            padding: 0 24px;
          `}
          onClick={clearMessage}
        >
          <Banner
            iconSrc={message.type === 'success' ? '/icons/success.png' : '/icons/error.png'}
            top={message.type === 'success' ? '완료' : '오류'}
            bottom={message.text}
          />
          <Spacing size={24} />
        </div>
      )}

      <MyReservationList rooms={rooms} list={myReservations} onCancel={handleCancel} />

      <div
        css={css`
          padding: 0 24px;
          margin-top: 24px;
        `}
      >
        <Button display="full" onClick={() => navigate('/booking')}>
          예약하기
        </Button>
      </div>
    </div>
  );
}
