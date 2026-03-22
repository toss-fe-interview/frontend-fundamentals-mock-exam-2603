import { css } from '@emotion/react';
import { useQuery } from '@tanstack/react-query';
import { Text, Spacing, Button, ListRow } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { EQUIPMENT_LABELS } from 'constants/reservation';
import { type Room, filterByCapacity, filterByEquipment, filterByFloor, RoomPolicy } from 'models/room.model';
import { validateTimeRange, hasTimeConflict } from 'models/reservation.model';
import { roomsQueryOptions } from 'queries/rooms-query-options';
import { reservationsQueryOptions } from 'queries/reservations-query-options';
import { useBookingDate } from 'hooks/use-booking-date';
import { useBookingStartTime, useBookingEndTime } from 'hooks/use-booking-time';
import { useBookingAttendees } from 'hooks/use-booking-attendees';
import { useBookingEquipment } from 'hooks/use-booking-equipment';
import { useBookingFloor } from 'hooks/use-booking-floor';

interface AvailableRoomListProps {
  selectedRoomId: string | null;
  onSelect: (roomId: string) => void;
  onBook: () => void;
  isPending: boolean;
}

export function AvailableRoomList({ selectedRoomId, onSelect, onBook, isPending }: AvailableRoomListProps) {
  const [date] = useBookingDate();
  const [startTime] = useBookingStartTime();
  const [endTime] = useBookingEndTime();
  const [attendees] = useBookingAttendees();
  const [equipment] = useBookingEquipment();
  const [preferredFloor] = useBookingFloor();

  const { data: rooms = [] } = useQuery(roomsQueryOptions());
  const { data: reservations = [] } = useQuery(reservationsQueryOptions(date));

  const hasTimeInputs = startTime !== '' && endTime !== '';
  const validationError = hasTimeInputs ? validateTimeRange(startTime, endTime, attendees) : null;
  const isFilterComplete = hasTimeInputs && !validationError;

  const availableRooms = isFilterComplete
    ? RoomPolicy.getAvailableRooms(rooms, [
        (room: Room) => filterByCapacity(room, attendees),
        (room: Room) => filterByEquipment(room, equipment),
        (room: Room) => filterByFloor(room, preferredFloor),
        (room: Room) => !hasTimeConflict(reservations, room.id, date, startTime, endTime),
      ])
    : [];

  if (!isFilterComplete) {
    return null;
  }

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
                onClick={() => onSelect(room.id)}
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
      <Button display="full" onClick={onBook} disabled={isPending}>
        {isPending ? '예약 중...' : '확정'}
      </Button>
    </div>
  );
}
