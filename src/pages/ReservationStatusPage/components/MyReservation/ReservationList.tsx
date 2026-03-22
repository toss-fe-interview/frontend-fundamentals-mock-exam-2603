import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';
import { Button, ListRow, Text } from '_tosslib/components';
import { EQUIPMENT_LABELS } from 'pages/ReservationStatusPage/constants';
import { useQuery } from '@tanstack/react-query';
import { useRoomsQueries } from '../../../../api/query/room';

type Reservation = {
  id: string;
  roomId: string;
  date: string;
  start: string;
  end: string;
  attendees: number;
  equipment: string[];
};

type ReservationListProps = {
  myReservationList: Reservation[];
  onCancel: (id: string) => void;
};

export const ReservationList = ({ myReservationList, onCancel }: ReservationListProps) => {
  const { data: rooms = [] } = useQuery(useRoomsQueries.list());

  const getRoomName = (roomId: string) =>
    rooms.find((r: { id: string; name: string }) => r.id === roomId)?.name ?? roomId;



  if (myReservationList.length === 0) {
    return <EmptyReservation />;
  }

  return (
    <div
      css={css`
        display: flex;
        flex-direction: column;
        gap: 10px;
      `}
    >
      {myReservationList.map((res: Reservation) => (
        <div
          key={res.id}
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
              <CancelButton
                onClick={()=>{
                  onCancel(res.id);
                }}
              />
            }
          />
        </div>
      ))}
    </div>
  );
};

const EmptyReservation = () => {
  return (
    <div
      css={css`
        padding: 40px 0;
        text-align: center;
        background: ${colors.grey50};
        border-radius: 14px;
      `}
    >
      <Text typography="t6" color={colors.grey500}>
        예약 내역이 없습니다.
      </Text>
    </div>
  );
};

const CancelButton = ({ onClick }: { onClick: () => void }) => {
  return (
    <Button
      type="danger"
      style="weak"
      size="small"
      onClick={e => {
        e.stopPropagation();
        if (window.confirm('정말 취소하시겠습니까?')) {
          onClick();
        }
      }}
    >
      취소
    </Button>
  );
};
