import { css } from '@emotion/react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Text, ListRow } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { getRooms, getReservations } from 'pages/remotes';
import { useBookingParams } from './hooks/useBookingParams';

const EQUIPMENT_LABELS: Record<string, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

interface Room {
  id: string;
  name: string;
  floor: number;
  capacity: number;
  equipment: string[];
}

interface AvailableRoomListProps {
  renderHeader: (rooms: Room[]) => React.ReactNode;
  selectedRoomId: string | null;
  onSelect: (id: string) => void;
}

export function AvailableRoomList({ renderHeader, selectedRoomId, onSelect }: AvailableRoomListProps) {
  const { date, startTime, endTime, attendees, equipment, preferredFloor } = useBookingParams();

  const { data: rooms } = useSuspenseQuery({ queryKey: ['rooms'], queryFn: getRooms });
  const { data: reservations } = useSuspenseQuery({
    queryKey: ['reservations', date],
    queryFn: () => getReservations(date),
  });

  const availableRooms = rooms
    .filter(room => {
      if (room.capacity < attendees) {
        return false;
      }

      if (!equipment.every(eq => room.equipment.includes(eq))) {
        return false;
      }

      if (preferredFloor !== null && room.floor !== preferredFloor) {
        return false;
      }

      const hasConflict = reservations.some(
        r => r.roomId === room.id && r.date === date && r.start < endTime && r.end > startTime
      );

      if (hasConflict) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (a.floor !== b.floor) {
        return a.floor - b.floor;
      }

      return a.name.localeCompare(b.name);
    });

  return (
    <>
      {renderHeader(availableRooms)}

      {availableRooms.length === 0 && (
        <div
          css={css`
            padding: 40px 0;
            text-align: center;
            background: ${colors.grey50};
            border-radius: 14px;
          `}
        >
          <Text typography="t6" color={colors.grey500}>
            조건에 맞는 회의실이 없습니다.
          </Text>
        </div>
      )}

      {availableRooms.length !== 0 && (
        <div
          css={css`
            display: flex;
            flex-direction: column;
            gap: 10px;
          `}
        >
          {availableRooms.map(room => {
            const isSelected = selectedRoomId === room.id;

            return (
              <div
                key={room.id}
                onClick={() => onSelect(room.id)}
                role="button"
                aria-pressed={isSelected}
                aria-label={room.name}
                css={css`
                  cursor: pointer;
                  padding: 14px 16px;
                  border-radius: 14px;
                  border: 2px solid ${isSelected ? colors.blue500 : colors.grey200};
                  background: ${isSelected ? colors.blue50 : colors.white};
                  transition: all 0.15s;
                  &:hover {
                    border-color: ${isSelected ? colors.blue500 : colors.grey300};
                  }
                `}
              >
                <ListRow
                  contents={
                    <ListRow.Text2Rows
                      top={room.name}
                      topProps={{ typography: 't6', fontWeight: 'bold', color: colors.grey900 }}
                      bottom={`${room.floor}층 · ${room.capacity}명 · ${room.equipment
                        .map(e => EQUIPMENT_LABELS[e])
                        .join(', ')}`}
                      bottomProps={{ typography: 't7', color: colors.grey600 }}
                    />
                  }
                  right={
                    isSelected && (
                      <Text typography="t7" fontWeight="bold" color={colors.blue500}>
                        선택됨
                      </Text>
                    )
                  }
                />
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
