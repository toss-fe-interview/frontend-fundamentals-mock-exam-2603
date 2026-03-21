import { css } from '@emotion/react';
import { useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Spacing, Text, ListRow, Button } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { getRooms, getMyReservations, cancelReservation } from 'pages/remotes';
import { queryKeys } from 'pages/queries';
import type { Room, Reservation } from '_tosslib/server/types';
import { EQUIPMENT_LABELS } from 'pages/constants';

interface MyReservationItemProps {
  reservation: Reservation;
  roomName: string;
  onCancel: (id: string) => void;
  isCancelling: boolean;
}

function MyReservationItem({ reservation, roomName, onCancel, isCancelling }: MyReservationItemProps) {
  return (
    <div css={css`padding: 14px 16px; border-radius: 14px; background: ${colors.grey50}; border: 1px solid ${colors.grey200};`}>
      <ListRow
        contents={
          <ListRow.Text2Rows
            top={roomName}
            topProps={{ typography: 't6', fontWeight: 'bold', color: colors.grey900 }}
            bottom={`${reservation.date} ${reservation.start}~${reservation.end} · ${reservation.attendees}명 · ${reservation.equipment.map(e => EQUIPMENT_LABELS[e]).join(', ') || '장비 없음'}`}
            bottomProps={{ typography: 't7', color: colors.grey600 }}
          />
        }
        right={
          <Button
            type="danger"
            style="weak"
            size="small"
            disabled={isCancelling}
            onClick={(e) => {
              e.stopPropagation();
              if (window.confirm('정말 취소하시겠습니까?')) {
                onCancel(reservation.id);
              }
            }}
          >
            취소
          </Button>
        }
      />
    </div>
  );
}

interface MyReservationListProps {
  onMessage: (message: { type: 'success' | 'error'; text: string }) => void;
}

export function MyReservationList({ onMessage }: MyReservationListProps) {
  const queryClient = useQueryClient();
  const { data: rooms } = useSuspenseQuery({ queryKey: queryKeys.rooms.all.queryKey, queryFn: getRooms });
  const { data: myReservationList } = useSuspenseQuery({ queryKey: queryKeys.myReservations.all.queryKey, queryFn: getMyReservations });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => cancelReservation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reservations._def });
      queryClient.invalidateQueries({ queryKey: queryKeys.myReservations.all.queryKey });
    },
  });

  const handleCancel = async (id: string) => {
    try {
      await cancelMutation.mutateAsync(id);
      onMessage({ type: 'success', text: '예약이 취소되었습니다.' });
    } catch {
      onMessage({ type: 'error', text: '취소에 실패했습니다.' });
    }
  };

  const getRoomName = (roomId: string) => rooms.find((r: Room) => r.id === roomId)?.name ?? roomId;

  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const upcomingReservations = myReservationList.filter((res: Reservation) => res.date >= today);

  return (
    <div css={css`padding: 0 24px;`}>
      <div css={css`display: flex; align-items: baseline; gap: 6px;`}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          내 예약
        </Text>
        {upcomingReservations.length > 0 && (
          <Text typography="t7" fontWeight="medium" color={colors.grey500}>
            {upcomingReservations.length}건
          </Text>
        )}
      </div>
      <Spacing size={16} />

      {upcomingReservations.length === 0 ? (
        <div css={css`padding: 40px 0; text-align: center; background: ${colors.grey50}; border-radius: 14px;`}>
          <Text typography="t6" color={colors.grey500}>
            예약 내역이 없습니다.
          </Text>
        </div>
      ) : (
        <div css={css`display: flex; flex-direction: column; gap: 10px;`}>
          {upcomingReservations.map((res: Reservation) => (
            <MyReservationItem
              key={res.id}
              reservation={res}
              roomName={getRoomName(res.roomId)}
              onCancel={handleCancel}
              isCancelling={cancelMutation.isPending}
            />
          ))}
        </div>
      )}
    </div>
  );
}
