import { css } from '@emotion/react';
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Top, Spacing, Border, Button } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { formatDate } from 'features/reservation/lib/date';
import { Reservation, Room } from 'features/reservation/types';
import { MyReservationsSection } from './components/MyReservationsSection';
import { ReservationDateSelector } from './components/ReservationDateSelector';
import { ReservationTimelineSection } from './components/ReservationTimelineSection';
import { StatusBanner } from './components/StatusBanner';
import { useReservationStatusData } from './hooks/useReservationStatusData';
import { useReservationStatusMessage } from './hooks/useReservationStatusMessage';

interface ReservationStatusLocationState {
  message?: string;
}

function createRoomNameById(rooms: Room[]) {
  const roomNameById: Record<string, string> = {};

  rooms.forEach(room => {
    roomNameById[room.id] = room.name;
  });

  return roomNameById;
}

function groupReservationsByRoomId(reservations: Reservation[]) {
  const reservationsByRoomId: Record<string, Reservation[]> = {};

  reservations.forEach(reservation => {
    if (!reservationsByRoomId[reservation.roomId]) {
      reservationsByRoomId[reservation.roomId] = [];
    }

    reservationsByRoomId[reservation.roomId].push(reservation);
  });

  return reservationsByRoomId;
}

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const today = formatDate(new Date());
  const [date, setDate] = useState(today);
  const [activeReservationId, setActiveReservationId] = useState<string | null>(null);
  const locationState = location.state as ReservationStatusLocationState | null;
  const { message, setSuccessMessage, setErrorMessage } = useReservationStatusMessage(locationState?.message);
  const { rooms, reservations, myReservations, cancelReservation } = useReservationStatusData(date);

  const roomNameById = createRoomNameById(rooms);
  const reservationsByRoomId = groupReservationsByRoomId(reservations);

  const handleCancel = async (reservationId: string) => {
    try {
      await cancelReservation(reservationId);
      setSuccessMessage('예약이 취소되었습니다.');
    } catch {
      setErrorMessage('취소에 실패했습니다.');
    }
  };

  const handleToggleReservation = (reservationId: string) => {
    setActiveReservationId(currentReservationId => (currentReservationId === reservationId ? null : reservationId));
  };

  const getRoomName = (roomId: string) => roomNameById[roomId] ?? roomId;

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

      <ReservationDateSelector date={date} minDate={today} onChange={setDate} />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <ReservationTimelineSection
        rooms={rooms}
        reservationsByRoomId={reservationsByRoomId}
        activeReservationId={activeReservationId}
        onToggleReservation={handleToggleReservation}
      />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <StatusBanner message={message} />
      <MyReservationsSection reservations={myReservations} getRoomName={getRoomName} onCancel={handleCancel} />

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
