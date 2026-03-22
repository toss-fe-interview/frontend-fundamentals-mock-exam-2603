import { css } from '@emotion/react';
import { Border, Button, Spacing, Top } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTodayDateString } from 'shared/utils/reservationTime';
import DateSelectionSection from './components/DateSelectionSection';
import MessageBanner from './components/MessageBanner';
import MyReservationListSection from './components/MyReservationListSection';
import ReservationTimelineSection from './components/ReservationTimelineSection';
import { useReservationStatusData } from './hooks/useReservationStatusData';
import { useReservationStatusMessage } from './hooks/useReservationStatusMessage';

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const [date, setDate] = useState(getTodayDateString());
  const { message, showCancelSuccess, showCancelError } = useReservationStatusMessage();

  const handleDateChange = (date: string) => {
    setDate(date);
  };

  const { rooms, reservations, myReservationList, cancelReservationById } = useReservationStatusData(date);

  const handleCancel = async (id: string) => {
    try {
      await cancelReservationById(id);
      showCancelSuccess();
    } catch {
      showCancelError();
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
        <DateSelectionSection date={date} onChange={handleDateChange} />
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {/* 예약 현황 타임라인 */}
      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <ReservationTimelineSection rooms={rooms} reservations={reservations} />
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {/* 메시지 배너 */}
      {message && (
        <div
          css={css`
            padding: 0 24px;
          `}
        >
          <MessageBanner type={message.type} text={message.text} />
          <Spacing size={12} />
        </div>
      )}

      {/* 내 예약 목록 */}
      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <MyReservationListSection rooms={rooms} myReservationList={myReservationList} onCancel={handleCancel} />
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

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
