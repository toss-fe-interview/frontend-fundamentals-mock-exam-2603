import { css } from '@emotion/react';
import { Text, ListRow, Button } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import type { Reservation } from '@/types/reservation.types';
import { EQUIPMENT_LABELS } from '@/consts/rooms';

type Props = {
  items: Reservation[];
  resolveRoomName: (roomId: string) => string;
  onRequestCancel: (reservationId: string) => void;
};

export function MyReservations({ items, resolveRoomName, onRequestCancel }: Props) {
  if (items.length === 0)
    return (
      <div css={css`padding: 40px 0; text-align: center; background: ${colors.grey50}; border-radius: 14px;`}>
        <Text typography="t6" color={colors.grey500}>
          예약 내역이 없습니다.
        </Text>
      </div>
    );

  return (
    <div css={css`display: flex; flex-direction: column; gap: 10px;`}>
      {items.map((myReservation) => (
        <div
          key={myReservation.id}
          css={css`padding: 14px 16px; border-radius: 14px; background: ${colors.grey50}; border: 1px solid ${colors.grey200};`}
        >
          <ListRow
            contents={
              <ListRow.Text2Rows
                top={resolveRoomName(myReservation.roomId)}
                topProps={{ typography: 't6', fontWeight: 'bold', color: colors.grey900 }}
                bottom={`${myReservation.date} ${myReservation.start}~${myReservation.end} · ${myReservation.attendees}명 · ${myReservation.equipment.map((equipmentKey) => EQUIPMENT_LABELS[equipmentKey] ?? equipmentKey).join(', ') || '장비 없음'}`}
                bottomProps={{ typography: 't7', color: colors.grey600 }}
              />
            }
            right={
              <Button
                type="danger"
                style="weak"
                size="small"
                onClick={(clickEvent) => {
                  clickEvent.stopPropagation();
                  if (window.confirm('정말 취소하시겠습니까?')) onRequestCancel(myReservation.id);
                }}
              >
                취소
              </Button>
            }
          />
        </div>
      ))}
    </div>
  );
}
