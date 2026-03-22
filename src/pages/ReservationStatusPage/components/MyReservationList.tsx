import { css } from '@emotion/react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Spacing, Button, Text, ListRow } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { roomQuery } from 'queries/room.query';
import { reservationQuery } from 'queries/reservation.query';
import { reservationMutation } from 'mutations/reservation.mutation';
import { EQUIPMENT_LABELS } from 'constants/equipment';

interface Props {
  label: string;
  onCancelSuccess: () => void;
  onCancelError: () => void;
}

export function MyReservationList({ label, onCancelSuccess, onCancelError }: Props) {
  const { data: rooms = [] } = useQuery(roomQuery.list());
  const { data: myReservationList = [] } = useQuery(reservationQuery.myList());
  const cancelMutation = useMutation(reservationMutation.cancel());

  const getRoomName = (roomId: string) => rooms.find(room => room.id === roomId)?.name ?? roomId;

  const handleCancel = async (id: string) => {
    try {
      await cancelMutation.mutateAsync({ id });
      onCancelSuccess();
    } catch {
      onCancelError();
    }
  };

  return (
    <div
      css={css`
        padding: 0 24px;
      `}
    >
      <div
        css={css`
          display: flex;
          align-items: baseline;
          gap: 6px;
        `}
      >
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          {label}
        </Text>
        {myReservationList.length > 0 && (
          <Text typography="t7" fontWeight="medium" color={colors.grey500}>
            {myReservationList.length}건
          </Text>
        )}
      </div>
      <Spacing size={16} />

      {myReservationList.length === 0 ? (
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
      ) : (
        <div
          css={css`
            display: flex;
            flex-direction: column;
            gap: 10px;
          `}
        >
          {myReservationList.map(reservation => {
            const equipmentText =
              reservation.equipment.map(equipment => EQUIPMENT_LABELS[equipment]).join(', ') || '장비 없음';
            const summary = `${reservation.date} ${reservation.start}~${reservation.end} · ${reservation.attendees}명 · ${equipmentText}`;
            return (
              <div
                key={reservation.id}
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
                      top={getRoomName(reservation.roomId)}
                      topProps={{ typography: 't6', fontWeight: 'bold', color: colors.grey900 }}
                      bottom={summary}
                      bottomProps={{ typography: 't7', color: colors.grey600 }}
                    />
                  }
                  right={
                    <Button
                      type="danger"
                      style="weak"
                      size="small"
                      onClick={event => {
                        event.stopPropagation();
                        if (window.confirm('정말 취소하시겠습니까?')) {
                          handleCancel(reservation.id);
                        }
                      }}
                    >
                      취소
                    </Button>
                  }
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
