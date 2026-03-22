import { css } from '@emotion/react';
import { Spacing, Button, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { useRooms, useReservations } from 'hooks/queries';
import type { FilterValues } from './BookingFilterForm';
import { RoomCard } from './RoomCard';

interface AvailableRoomListProps {
  filters: FilterValues;
  selectedRoomId: string | null;
  onSelect: (roomId: string) => void;
  onBook: () => void;
  isBooking: boolean;
}

export function AvailableRoomList({
  filters,
  selectedRoomId,
  onSelect,
  onBook,
  isBooking,
}: AvailableRoomListProps) {
  const { data: rooms = [] } = useRooms();
  const { data: reservations = [] } = useReservations(filters.date);

  const availableRooms = rooms
    .filter((room: { id: string; capacity: number; equipment: string[]; floor: number }) => {
      if (room.capacity < filters.attendees) return false;
      if (!filters.equipment.every(eq => room.equipment.includes(eq))) return false;
      if (filters.preferredFloor !== null && room.floor !== filters.preferredFloor) return false;
      const hasConflict = reservations.some(
        (r: { roomId: string; date: string; start: string; end: string }) =>
          r.roomId === room.id &&
          r.date === filters.date &&
          r.start < filters.endTime &&
          r.end > filters.startTime
      );
      if (hasConflict) return false;
      return true;
    })
    .sort((a: { floor: number; name: string }, b: { floor: number; name: string }) => {
      if (a.floor !== b.floor) return a.floor - b.floor;
      return a.name.localeCompare(b.name);
    });

  return (
    <>
      <div css={headerStyle}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 가능 회의실
        </Text>
        <Text typography="t7" fontWeight="medium" color={colors.grey500}>
          {availableRooms.length}개
        </Text>
      </div>
      <Spacing size={16} />

      {availableRooms.length === 0 ? (
        <div css={emptyStateStyle}>
          <Text typography="t6" color={colors.grey500}>
            조건에 맞는 회의실이 없습니다.
          </Text>
        </div>
      ) : (
        <div css={listStyle}>
          {availableRooms.map(room => (
            <RoomCard
              key={room.id}
              room={room}
              isSelected={selectedRoomId === room.id}
              onSelect={() => onSelect(room.id)}
            />
          ))}
        </div>
      )}

      <Spacing size={16} />
      <Button display="full" onClick={onBook} disabled={isBooking}>
        {isBooking ? '예약 중...' : '확정'}
      </Button>
    </>
  );
}

const headerStyle = css`
  display: flex;
  align-items: baseline;
  gap: 6px;
`;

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
