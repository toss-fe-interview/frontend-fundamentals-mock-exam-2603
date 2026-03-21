import { css } from '@emotion/react';
import { useSearchParams } from 'react-router-dom';
import { useSuspenseQuery } from '@tanstack/react-query';
import qs from 'qs';
import { Spacing, Text, ListRow } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { getRooms, getReservations } from 'pages/remotes';
import { queryKeys } from 'pages/queries';
import { isEquipment, formatDate } from './FilterPanel';

const EQUIPMENT_LABELS: Record<string, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

interface AvailableRoomListProps {
  selectedRoomId: string | null;
  onSelectRoom: (roomId: string) => void;
}

export function AvailableRoomList({ selectedRoomId, onSelectRoom }: AvailableRoomListProps) {
  const [searchParams] = useSearchParams();
  const parsed = qs.parse(searchParams.toString(), { comma: true });

  const date = typeof parsed.date === 'string' && parsed.date ? parsed.date : formatDate(new Date());
  const startTime = typeof parsed.startTime === 'string' ? parsed.startTime : '';
  const endTime = typeof parsed.endTime === 'string' ? parsed.endTime : '';
  const attendees = Math.max(1, typeof parsed.attendees === 'string' && parsed.attendees ? Number(parsed.attendees) : 1);

  const rawEquipment = parsed.equipment;
  const equipment = Array.isArray(rawEquipment)
    ? rawEquipment.filter(isEquipment)
    : typeof rawEquipment === 'string' && rawEquipment
    ? [rawEquipment].filter(isEquipment)
    : [];

  const preferredFloor =
    typeof parsed.floor === 'string' && parsed.floor ? Number(parsed.floor) : null;

  const hasTimeInputs = startTime !== '' && endTime !== '';
  const hasTimeError = hasTimeInputs && (endTime <= startTime || attendees < 1);
  const isFilterComplete = hasTimeInputs && !hasTimeError;

  const { data: rooms } = useSuspenseQuery({ queryKey: queryKeys.rooms.all.queryKey, queryFn: getRooms });
  const { data: reservations } = useSuspenseQuery({ queryKey: queryKeys.reservations.byDate(date).queryKey, queryFn: () => getReservations(date) });

  if (!isFilterComplete) {
    return null;
  }

  const availableRooms = rooms
    .filter(room => {
      if (room.capacity < attendees) return false;
      if (!equipment.every(eq => room.equipment.includes(eq))) return false;
      if (preferredFloor !== null && room.floor !== preferredFloor) return false;
      const hasConflict = reservations.some(
        r => r.roomId === room.id && r.date === date && r.start < endTime && r.end > startTime
      );
      if (hasConflict) return false;
      return true;
    })
    .sort((a, b) => {
      if (a.floor !== b.floor) return a.floor - b.floor;
      return a.name.localeCompare(b.name);
    });

  return (
    <div css={css`padding: 0 24px;`}>
      <div css={css`display: flex; align-items: baseline; gap: 6px;`}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 가능 회의실
        </Text>
        <Text typography="t7" fontWeight="medium" color={colors.grey500}>
          {availableRooms.length}개
        </Text>
      </div>
      <Spacing size={16} />

      {availableRooms.length === 0 ? (
        <div css={css`padding: 40px 0; text-align: center; background: ${colors.grey50}; border-radius: 14px;`}>
          <Text typography="t6" color={colors.grey500}>
            조건에 맞는 회의실이 없습니다.
          </Text>
        </div>
      ) : (
        <div css={css`display: flex; flex-direction: column; gap: 10px;`}>
          {availableRooms.map(room => {
            const isSelected = selectedRoomId === room.id;
            return (
              <div
                key={room.id}
                onClick={() => onSelectRoom(room.id)}
                role="button"
                aria-pressed={isSelected}
                aria-label={room.name}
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
                      top={room.name}
                      topProps={{ typography: 't6', fontWeight: 'bold', color: colors.grey900 }}
                      bottom={`${room.floor}층 · ${room.capacity}명 · ${room.equipment.map(e => EQUIPMENT_LABELS[e]).join(', ')}`}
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
          })}
        </div>
      )}

      <Spacing size={16} />
    </div>
  );
}
