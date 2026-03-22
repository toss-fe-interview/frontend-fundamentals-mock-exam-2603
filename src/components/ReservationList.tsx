import { css } from '@emotion/react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Text, ListRow, Button } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { roomsQueryOptions } from 'queries/rooms-query-options';
import { myReservationsQueryOptions } from 'queries/reservations-query-options';
import { useCancelReservationMutation } from 'queries/cancel-reservation-mutation-options';
import { useNavigationMessage } from 'hooks/use-navigation-message';
import { EQUIPMENT_LABELS } from 'constants/reservation';
import { RoomPolicy } from 'models/room.model';

export function ReservationList() {
  const { data: rooms } = useSuspenseQuery(roomsQueryOptions());
  const { data: reservations } = useSuspenseQuery(myReservationsQueryOptions());

  if (reservations.length === 0) {
    return <ReservationList.Empty />;
  }

  return (
    <div css={css`display: flex; flex-direction: column; gap: 10px;`}>
      {reservations.map(res => (
        <ReservationList.Item
          key={res.id}
          id={res.id}
          top={RoomPolicy.getRoomName(rooms, res.roomId)}
          bottom={`${res.date} ${res.start}~${res.end} · ${res.attendees}명 · ${res.equipment.map(e => EQUIPMENT_LABELS[e]).join(', ') || '장비 없음'}`}
        />
      ))}
    </div>
  );
}

interface ReservationListItemProps {
  id: string;
  top: string;
  bottom: string;
}

ReservationList.Item = function Item({ id, top, bottom }: ReservationListItemProps) {
  const cancelMutation = useCancelReservationMutation();
  const [, setMessage] = useNavigationMessage();

  const handleCancel = async () => {
    try {
      await cancelMutation.mutateAsync(id);
      setMessage({ type: 'success', text: '예약이 취소되었습니다.' });
    } catch {
      setMessage({ type: 'error', text: '취소에 실패했습니다.' });
    }
  };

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
        right={
          <Button
            type="danger"
            style="weak"
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              if (window.confirm('정말 취소하시겠습니까?')) {
                handleCancel();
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

ReservationList.Empty = () => (
  <div css={css`padding: 40px 0; text-align: center; background: ${colors.grey50}; border-radius: 14px;`}>
    <Text typography="t6" color={colors.grey500}>
      예약 내역이 없습니다.
    </Text>
  </div>
);

ReservationList.Loading = () => (
  <div css={css`padding: 40px 0; text-align: center; background: ${colors.grey50}; border-radius: 14px;`}>
    <Text typography="t6" color={colors.grey500}>
      예약 내역을 불러오는 중...
    </Text>
  </div>
);

ReservationList.Error = ({ error, resetErrorBoundary }: { error: Error; resetErrorBoundary: (...args: unknown[]) => void }) => (
  <div css={css`padding: 20px 0; text-align: center; background: ${colors.grey50}; border-radius: 14px;`}>
    <ListRow
      contents={<ListRow.Text2Rows top={error?.message || '예약 내역을 불러오는 중 오류가 발생했습니다.'} topProps={{ typography: 't6', color: colors.red500 }} bottom="" bottomProps={{}} />}
      right={<Button size="small" onClick={() => resetErrorBoundary()}>재시도</Button>}
    />
  </div>
);
