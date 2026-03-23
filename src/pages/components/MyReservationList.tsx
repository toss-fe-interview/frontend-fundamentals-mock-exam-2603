import { css } from '@emotion/react';
import { Text, Spacing, Button, ListRow } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { EQUIPMENT_LABELS } from 'pages/constants';
import { Reservation } from 'pages/types';

interface MyReservationListProps {
  reservations: Reservation[];
  getRoomName: (roomId: string) => string;
  onCancel: (id: string) => void;
}

export function MyReservationList({ reservations, getRoomName, onCancel }: MyReservationListProps) {
  return (
    <div css={css`padding: 0 24px;`}>
      <div css={css`display: flex; align-items: baseline; gap: 6px;`}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          내 예약
        </Text>
        {reservations.length > 0 && (
          <Text typography="t7" fontWeight="medium" color={colors.grey500}>
            {reservations.length}건
          </Text>
        )}
      </div>
      <Spacing size={16} />

      {reservations.length === 0 ? (
        <div css={css`padding: 40px 0; text-align: center; background: ${colors.grey50}; border-radius: 14px;`}>
          <Text typography="t6" color={colors.grey500}>
            예약 내역이 없습니다.
          </Text>
        </div>
      ) : (
        <div css={css`display: flex; flex-direction: column; gap: 10px;`}>
          {reservations.map(res => (
            <MyReservationItem
              key={res.id}
              reservation={res}
              roomName={getRoomName(res.roomId)}
              onCancel={() => {
                if (window.confirm('정말 취소하시겠습니까?')) {
                  onCancel(res.id);
                }
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface MyReservationItemProps {
  reservation: Reservation;
  roomName: string;
  onCancel: () => void;
}

function MyReservationItem({ reservation: res, roomName, onCancel }: MyReservationItemProps) {
  const equipmentText = res.equipment.map(e => EQUIPMENT_LABELS[e]).join(', ') || '장비 없음';

  return (
    <div css={css`padding: 14px 16px; border-radius: 14px; background: ${colors.grey50}; border: 1px solid ${colors.grey200};`}>
      <ListRow
        contents={
          <ListRow.Text2Rows
            top={roomName}
            topProps={{ typography: 't6', fontWeight: 'bold', color: colors.grey900 }}
            bottom={`${res.date} ${res.start}~${res.end} · ${res.attendees}명 · ${equipmentText}`}
            bottomProps={{ typography: 't7', color: colors.grey600 }}
          />
        }
        right={
          <Button
            type="danger"
            style="weak"
            size="small"
            onClick={(e) => { e.stopPropagation(); onCancel(); }}
          >
            취소
          </Button>
        }
      />
    </div>
  );
}
