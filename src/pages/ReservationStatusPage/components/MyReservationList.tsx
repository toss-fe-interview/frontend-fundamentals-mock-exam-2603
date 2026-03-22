import { css } from '@emotion/react';
import { Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { useSuspenseMyReservations, useSuspenseRooms } from 'hooks/queries';
import { useCancelReservation } from 'hooks/mutations';
import { MyReservationCard } from './MyReservationCard';

interface MyReservationListProps {
  onMessage: (message: { type: 'success' | 'error'; text: string }) => void;
}

export function MyReservationList({ onMessage }: MyReservationListProps) {
  const { data: reservations } = useSuspenseMyReservations();
  const { data: rooms } = useSuspenseRooms();
  const cancelMutation = useCancelReservation();

  const getRoomName = (roomId: string) => rooms.find(r => r.id === roomId)?.name ?? roomId;

  const handleCancel = async (id: string) => {
    try {
      await cancelMutation.mutateAsync(id);
      onMessage({ type: 'success', text: '예약이 취소되었습니다.' });
    } catch {
      onMessage({ type: 'error', text: '취소에 실패했습니다.' });
    }
  };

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
          onCancel={handleCancel}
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
