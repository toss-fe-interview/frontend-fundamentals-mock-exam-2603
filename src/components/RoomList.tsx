import { css } from '@emotion/react';
import { useQuery } from '@tanstack/react-query';
import { Text, Spacing, ListRow } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { type Room, type FilterRoom, orderByFloorAndName } from 'models/room.model';
import { roomsQueryOptions } from 'queries/rooms-query-options';
import { useSelectedRoomId } from 'hooks/use-selected-room-id';
import { EQUIPMENT_LABELS } from 'constants/reservation';

export function RoomList({
  filters,
}: {
  filters?: FilterRoom[];
}) {
  const { data: rooms = [] } = useQuery(roomsQueryOptions());

  const filtered = rooms
    .filter(room => filters?.every(f => f(room)) ?? true)
    .sort(orderByFloorAndName);

  if (filtered.length === 0) {
    return <RoomList.Empty />;
  }

  return (
    <div css={css`display: flex; flex-direction: column; gap: 10px;`}>
      {filtered.map(room => (
        <RoomList.Item
          key={room.id}
          id={room.id}
          top={room.name}
          bottom={`${room.floor}층 · ${room.capacity}명 · ${room.equipment.map(e => EQUIPMENT_LABELS[e]).join(', ')}`}
        />
      ))}
    </div>
  );
}

RoomList.Item = function Item({
  id,
  top,
  bottom,
}: {
  id: string;
  top: string;
  bottom: string;
}) {
  const [selectedRoomId, setSelectedRoomId] = useSelectedRoomId();
  const isSelected = selectedRoomId === id;

  return (
    <div
      onClick={() => setSelectedRoomId(id)}
      role="button"
      aria-pressed={isSelected}
      aria-label={top}
      css={css`
        cursor: pointer; padding: 14px 16px; border-radius: 14px;
        border: 2px solid ${isSelected ? colors.blue500 : colors.grey200};
        background: ${isSelected ? colors.blue50 : colors.white};
        transition: all 0.15s;
        &:hover { border-color: ${isSelected ? colors.blue500 : colors.grey300}; }
      `}
    >
      <ListRow
        contents={
          <ListRow.Text2Rows
            top={top}
            topProps={{ typography: 't6', fontWeight: 'bold', color: colors.grey900 }}
            bottom={bottom}
            bottomProps={{ typography: 't7', color: colors.grey600 }}
          />
        }
        right={
          isSelected ? (
            <Text typography="t7" fontWeight="bold" color={colors.blue500}>선택됨</Text>
          ) : undefined
        }
      />
    </div>
  );
};

RoomList.Empty = () => (
  <div css={css`padding: 40px 0; text-align: center; background: ${colors.grey50}; border-radius: 14px;`}>
    <Text typography="t6" color={colors.grey500}>
      조건에 맞는 회의실이 없습니다.
    </Text>
  </div>
);
