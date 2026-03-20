import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';
import { Button, ListRow } from '_tosslib/components';
import { EQUIPMENT_LABELS } from '_tosslib/constants/reservation';
import { Reservation } from 'pages/remotes';

interface MyReservationItemProps {
  res: Reservation;

  getRoomName: (roomId: string) => string;
  handleCancel: (reservationId: string) => void;
}
const MyReservationItem = ({ res, getRoomName, handleCancel }: MyReservationItemProps) => {
  return (
    <div
      css={css`
        padding: 14px 16px;
        border-radius: 14px;
        background: ${colors.grey50};
        border: 1px solid ${colors.grey200};
      `}
    >
      <ListRow
        contents={
          <ListRow.Text2Rows
            top={getRoomName(res.roomId)}
            topProps={{ typography: 't6', fontWeight: 'bold', color: colors.grey900 }}
            bottom={`${res.date} ${res.start}~${res.end} · ${res.attendees}명 · ${
              res.equipment.map((e: string) => EQUIPMENT_LABELS[e]).join(', ') || '장비 없음'
            }`}
            bottomProps={{ typography: 't7', color: colors.grey600 }}
          />
        }
        right={
          <Button
            type="danger"
            style="weak"
            size="small"
            onClick={e => {
              e.stopPropagation();
              if (window.confirm('정말 취소하시겠습니까?')) {
                handleCancel(res.id);
              }
            }}
          >
            취소
          </Button>
        }
      />
    </div>
  );
};

export default MyReservationItem;
