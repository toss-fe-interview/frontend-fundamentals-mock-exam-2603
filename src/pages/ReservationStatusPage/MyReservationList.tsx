import { css } from '@emotion/react';
import { createContext, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSuspenseQuery, useSuspenseQueries, useMutation, useQueryClient } from '@tanstack/react-query';
import { Spacing, Button, Text, ListRow } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { queryKeys, cancelReservation } from 'pages/remotes';
import { roomsQueryOptions, myReservationsQueryOptions } from './api/queries';
import type { Reservation, Equipment } from '_tosslib/server/types';
import { Loader } from 'components/Loader';
import { ErrorFallback } from 'components/ErrorFallback';

type Message = { type: 'success' | 'error'; text: string };

const MessageContext = createContext<(msg: Message) => void>(() => {});
const useMessage = () => useContext(MessageContext);

function useReservationMessage() {
  const location = useLocation();
  const locationState = location.state as { message?: string } | null;

  const [message, setMessage] = useState<Message | null>(
    locationState?.message ? { type: 'success', text: locationState.message } : null
  );

  useEffect(() => {
    if (locationState?.message) {
      window.history.replaceState({}, '');
    }
  }, [locationState]);

  return [message, setMessage] as const;
}

export function MyReservationList() {
  const [message, setMessage] = useReservationMessage();

  return (
    <MessageContext.Provider value={setMessage}>
      <ReservationMessageBanner message={message} />
      <MyReservationContent />
    </MessageContext.Provider>
  );
}

MyReservationList.Loader = Loader;
MyReservationList.Error = ErrorFallback;

function ReservationMessageBanner({ message }: { message: Message | null }) {
  if (!message) return null;

  return (
    <div css={css`padding: 0 24px;`}>
      <div
        css={css`
          padding: 10px 14px; border-radius: 10px;
          background: ${message.type === 'success' ? colors.blue50 : colors.red50};
          display: flex; align-items: center; gap: 8px;
        `}
      >
        <Text
          typography="t7"
          fontWeight="medium"
          color={message.type === 'success' ? colors.blue600 : colors.red500}
        >
          {message.text}
        </Text>
      </div>
      <Spacing size={12} />
    </div>
  );
}

function MyReservationContent() {
  useSuspenseQueries({
    queries: [
      roomsQueryOptions(),
      myReservationsQueryOptions(),
    ],
  });

  return (
    <div css={css`padding: 0 24px;`}>
      <MyReservationHeader />
      <MyReservationItems />
    </div>
  );
}

function MyReservationHeader() {
  const { data: myReservationList } = useSuspenseQuery(myReservationsQueryOptions());

  return (
    <>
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
    </>
  );
}

function MyReservationItems() {
  const { data: reservations } = useSuspenseQuery(myReservationsQueryOptions());

  if (reservations.length === 0) {
    return (
      <div css={css`padding: 40px 0; text-align: center; background: ${colors.grey50}; border-radius: 14px;`}>
        <Text typography="t6" color={colors.grey500}>
          예약 내역이 없습니다.
        </Text>
      </div>
    );
  }

  return (
    <div css={css`display: flex; flex-direction: column; gap: 10px;`}>
      {reservations.map(res => (
        <MyReservationItem key={res.id} reservation={res} />
      ))}
    </div>
  );
}

const EQUIPMENT_LABELS: Record<Equipment, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

function MyReservationItem({ reservation }: { reservation: Reservation }) {
  const { data: rooms } = useSuspenseQuery(roomsQueryOptions());
  const roomName = rooms.find(r => r.id === reservation.roomId)?.name ?? reservation.roomId;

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
        right={<CancelReservationButton reservationId={reservation.id} />}
      />
    </div>
  );
}

function CancelReservationButton({ reservationId }: { reservationId: string }) {
  const queryClient = useQueryClient();
  const onMessage = useMessage();

  const cancelMutation = useMutation({
    mutationFn: (id: string) => cancelReservation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reservations.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.myReservations.all });
      onMessage({ type: 'success', text: '예약이 취소되었습니다.' });
    },
    onError: () => {
      onMessage({ type: 'error', text: '취소에 실패했습니다.' });
    },
  });

  return (
    <Button
      type="danger"
      style="weak"
      size="small"
      onClick={(e) => {
        e.stopPropagation();
        if (window.confirm('정말 취소하시겠습니까?')) {
          cancelMutation.mutate(reservationId);
        }
      }}
    >
      취소
    </Button>
  );
}
