import { css } from '@emotion/react';
import { Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { Room } from 'models/room';
import { Reservation } from 'models/reservation';
import { MyReservationCard } from './MyReservationCard';

interface MyReservationListProps {
  reservations: Reservation[];
  rooms: Room[];
  onCancel: (id: string) => void;
}

export function MyReservationList({ reservations, rooms, onCancel }: MyReservationListProps) {
  const getRoomName = (roomId: string) => rooms.find(r => r.id === roomId)?.name ?? roomId;

  if (reservations.length === 0) {
    return (
      <div css={emptyStateStyle}>
        <Text typography="t6" color={colors.grey500}>
          예약 내역이 없습니다.
        </Text>
      </div>
    );
  }

  return (
    <div css={listStyle}>
      {reservations.map(reservation => (
        <MyReservationCard
          key={reservation.id}
          reservation={reservation}
          roomName={getRoomName(reservation.roomId)}
          onCancel={onCancel}
        />
      ))}
    </div>
  );
}

const emptyStateStyle = css`
  padding: 40px 0;
  text-align: center;
  background: ${colors.grey50};
  border-radius: 14px;
`;

const listStyle = css`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;
