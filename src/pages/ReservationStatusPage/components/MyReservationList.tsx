import { css } from '@emotion/react';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Mutation } from '@suspensive/react-query';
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

  const roomMap = useMemo(() => new Map(rooms.map(room => [room.id, room.name])), [rooms]);

  return (
    <div css={styles.container}>
      <div css={styles.header}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          {label}
        </Text>
        {myReservationList.length > 0 ? (
          <Text typography="t7" fontWeight="medium" color={colors.grey500}>
            {myReservationList.length}건
          </Text>
        ) : null}
      </div>
      <Spacing size={16} />

      {myReservationList.length === 0 ? (
        <div css={styles.empty}>
          <Text typography="t6" color={colors.grey500}>
            예약 내역이 없습니다.
          </Text>
        </div>
      ) : (
        <div css={styles.list}>
          {myReservationList.map(reservation => {
            const roomName = roomMap.get(reservation.roomId) ?? '';
            const equipmentText =
              reservation.equipment.map(equipment => EQUIPMENT_LABELS[equipment]).join(', ') || '장비 없음';

            const description = `${reservation.date} ${reservation.start}~${reservation.end} · ${reservation.attendees}명 · ${equipmentText}`;

            return (
              <div key={reservation.id} css={styles.card}>
                <ListRow
                  contents={
                    <ListRow.Text2Rows
                      top={roomName}
                      bottom={description}
                      topProps={{ typography: 't6', fontWeight: 'bold', color: colors.grey900 }}
                      bottomProps={{ typography: 't7', color: colors.grey600 }}
                    />
                  }
                  right={
                    <Mutation {...reservationMutation.cancel()}>
                      {({ mutateAsync, isPending }) => (
                        <Button
                          type="danger"
                          style="weak"
                          size="small"
                          disabled={isPending}
                          onClick={async () => {
                            if (!window.confirm('정말 취소하시겠습니까?')) return;
                            try {
                              await mutateAsync({ id: reservation.id });
                              onCancelSuccess();
                            } catch {
                              onCancelError();
                            }
                          }}
                        >
                          {isPending ? '취소 중...' : '취소'}
                        </Button>
                      )}
                    </Mutation>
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

const styles = {
  container: css`
    padding: 0 24px;
  `,
  header: css`
    display: flex;
    align-items: baseline;
    gap: 6px;
  `,
  empty: css`
    padding: 40px 0;
    text-align: center;
    background: ${colors.grey50};
    border-radius: 14px;
  `,
  list: css`
    display: flex;
    flex-direction: column;
    gap: 10px;
  `,
  card: css`
    padding: 14px 16px;
    border-radius: 14px;
    background: ${colors.grey50};
    border: 1px solid ${colors.grey200};
  `,
};
