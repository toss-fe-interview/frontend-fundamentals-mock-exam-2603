import { css } from '@emotion/react';
import { useQuery } from '@tanstack/react-query';
import { Spacing, Text, ListRow } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { sortBy } from 'es-toolkit';
import type { RoomDto } from 'models/room.dto';
import { formatEquipmentLabels } from 'constants/equipment';
import { roomQuery } from 'queries/room.query';
import { reservationQuery } from 'queries/reservation.query';
import { SectionTitle } from 'components/SectionTitle';
import { useBookingFilters } from '../hooks/useBookingFilters';

interface Props {
  title: string;
  selectedRoomId: string | null;
  onSelectRoom: (roomId: string) => void;
}

export function AvailableRoomList({ title, selectedRoomId, onSelectRoom }: Props) {
  const { filters } = useBookingFilters();
  const { data: rooms = [] } = useQuery(roomQuery.list());
  const { data: reservations = [] } = useQuery(reservationQuery.list({ date: filters.date }));

  // TODO: 각 filter를 named function으로 추출할지 검토
  // hasEnoughCapacity / hasRequiredEquipment / matchesPreferredFloor / hasNoTimeConflict
  const availableRooms = sortBy(
    rooms
      .filter(room => room.capacity >= filters.attendees)
      .filter(room => filters.equipment.every(item => room.equipment.includes(item)))
      .filter(room => filters.floor == null || room.floor === filters.floor)
      .filter(
        room =>
          !reservations.some(
            reservation =>
              reservation.roomId === room.id &&
              reservation.date === filters.date &&
              reservation.start < filters.endTime &&
              reservation.end > filters.startTime
          )
      ),
    [room => room.floor, room => room.name]
  );

  return (
    <div
      css={css`
        padding: 0 24px;
      `}
    >
      <SectionTitle title={title} description={`${availableRooms.length}개`} />
      <Spacing size={16} />

      {availableRooms.length === 0 ? (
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
      ) : (
        <div
          css={css`
            display: flex;
            flex-direction: column;
            gap: 10px;
          `}
        >
          {availableRooms.map(room => (
            <RoomListItem key={room.id} room={room} isSelected={selectedRoomId === room.id} onSelect={onSelectRoom} />
          ))}
        </div>
      )}
    </div>
  );
}

interface RoomListItemProps {
  room: RoomDto;
  isSelected: boolean;
  onSelect: (roomId: string) => void;
}

function RoomListItem({ room, isSelected, onSelect }: RoomListItemProps) {
  const equipmentText = formatEquipmentLabels(room.equipment);

  return (
    <div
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
            bottom={`${room.floor}층 · ${room.capacity}명 · ${equipmentText}`}
            bottomProps={{ typography: 't7', color: colors.grey600 }}
          />
        }
        right={
          isSelected ? (
            <Text typography="t7" fontWeight="bold" color={colors.blue500}>
              선택됨
            </Text>
          ) : undefined
        }
      />
    </div>
  );
}
