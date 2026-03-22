import { css } from '@emotion/react';
import { useQuery } from '@tanstack/react-query';
import { Text, Spacing, ListRow } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { roomsQueryOptions } from 'queries/rooms-query-options';
import { myReservationsQueryOptions } from 'queries/reservations-query-options';
import { EQUIPMENT_LABELS } from 'constants/reservation';
import { RoomPolicy } from 'models/room.model';

export function ReservationList({
  right,
}: {
  right?: (reservationId: string) => React.ReactNode;
}) {
  const { data: rooms = [] } = useQuery(roomsQueryOptions());
  const { data: reservations = [] } = useQuery(myReservationsQueryOptions());

  if (reservations.length === 0) {
    return <ReservationList.Empty />;
  }

  return (
    <div css={css`display: flex; flex-direction: column; gap: 10px;`}>
      {reservations.map(res => (
        <ReservationList.Item
          key={res.id}
          top={RoomPolicy.getRoomName(rooms, res.roomId)}
          bottom={`${res.date} ${res.start}~${res.end} · ${res.attendees}명 · ${res.equipment.map(e => EQUIPMENT_LABELS[e]).join(', ') || '장비 없음'}`}
          right={right?.(res.id)}
        />
      ))}
    </div>
  );
}

ReservationList.Item = function Item({
  top,
  bottom,
  right,
}: {
  top: string;
  bottom: string;
  right?: React.ReactNode;
}) {
  return (
    <div css={css`padding: 14px 16px; border-radius: 14px; background: ${colors.grey50}; border: 1px solid ${colors.grey200};`}>
      <ListRow
        contents={
          <ListRow.Text2Rows
            top={top}
            topProps={{ typography: 't6', fontWeight: 'bold', color: colors.grey900 }}
            bottom={bottom}
            bottomProps={{ typography: 't7', color: colors.grey600 }}
          />
        }
        right={right}
      />
    </div>
  );
};

ReservationList.Empty = () => (
  <div css={css`padding: 40px 0; text-align: center; background: ${colors.grey50}; border-radius: 14px;`}>
    <Text typography="t6" color={colors.grey500}>
      예약 내역이 없습니다.
    </Text>
  </div>
);
