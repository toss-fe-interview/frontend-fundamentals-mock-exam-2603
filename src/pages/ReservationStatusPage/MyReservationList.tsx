import { css } from '@emotion/react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Spacing, Button, Text, ListRow } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { getRoomsQueryOptions } from 'queries/rooms';
import { getMyReservationsQueryOptions } from 'queries/reservations';
import { useCancelReservationMutation } from 'queries/mutations';
import type { Reservation } from 'models/types';
import { EQUIPMENT_LABELS } from 'constants/equipment';

interface Message {
  type: 'success' | 'error';
  text: string;
}

interface MyReservationListProps {
  setMessage: (msg: Message) => void;
}

export function MyReservationList({ setMessage }: MyReservationListProps) {
  const { data: myReservationList } = useSuspenseQuery(getMyReservationsQueryOptions());
  const { data: rooms } = useSuspenseQuery(getRoomsQueryOptions());

  const cancelMutation = useCancelReservationMutation();

  const getRoomName = (roomId: string) =>
    rooms.find((r) => r.id === roomId)?.name ?? roomId;

  const handleCancel = async (id: string) => {
    try {
      await cancelMutation.mutateAsync(id);
      setMessage({ type: 'success', text: '예약이 취소되었습니다.' });
    } catch {
      setMessage({ type: 'error', text: '취소에 실패했습니다.' });
    }
  };

  return (
    <div css={css`padding: 0 24px;`}>
      <div css={css`display: flex; align-items: baseline; gap: 6px;`}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          내 예약
        </Text>
        {myReservationList.length > 0 && (
          <Text typography="t7" fontWeight="medium" color={colors.grey500}>
            {myReservationList.length}건
          </Text>
        )}
      </div>

      <Spacing size={16} />

      {myReservationList.length === 0 ? (
        <div css={css`padding: 40px 0; text-align: center; background: ${colors.grey50}; border-radius: 14px;`}>
          <Text typography="t6" color={colors.grey500}>
            예약 내역이 없습니다.
          </Text>
        </div>
      ) : (
        <div css={css`display: flex; flex-direction: column; gap: 10px;`}>
          {myReservationList.map((res: Reservation) => (
            <div
              key={res.id}
              css={css`padding: 14px 16px; border-radius: 14px; background: ${colors.grey50}; border: 1px solid ${colors.grey200};`}
            >
              <ListRow
                contents={
                  <ListRow.Text2Rows
                    top={getRoomName(res.roomId)}
                    topProps={{ typography: 't6', fontWeight: 'bold', color: colors.grey900 }}
                    bottom={`${res.date} ${res.start}~${res.end} · ${res.attendees}명 · ${res.equipment.map((e: string) => EQUIPMENT_LABELS[e]).join(', ') || '장비 없음'}`}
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
                        handleCancel(res.id);
                      }
                    }}
                  >
                    취소
                  </Button>
                }
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

MyReservationList.Loading = function Loading() {
  return (
    <div css={css`padding: 0 24px;`}>
      <div css={css`padding: 40px 0; text-align: center; background: ${colors.grey50}; border-radius: 14px;`}>
        <Text typography="t6" color={colors.grey500}>
          불러오는 중...
        </Text>
      </div>
    </div>
  );
};

MyReservationList.Error = function ErrorFallback() {
  return (
    <div css={css`padding: 0 24px;`}>
      <div css={css`padding: 40px 0; text-align: center; background: ${colors.grey50}; border-radius: 14px;`}>
        <Text typography="t6" color={colors.red500}>
          내 예약을 불러오지 못했습니다.
        </Text>
      </div>
    </div>
  );
};
