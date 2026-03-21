import { css } from '@emotion/react';
import { createContext, useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSuspenseQueries, useMutation, useQueryClient } from '@tanstack/react-query';
import { Spacing, Button, Text, ListRow } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { queryKeys, createReservation } from 'pages/remotes';
import { roomsQueryOptions, reservationsQueryOptions } from 'pages/queries';
import { EQUIPMENT_LABELS } from 'pages/domain/equipment';
import type { Room, Equipment } from '_tosslib/server/types';
import { useBookingFilter } from './useBookingFilter';
import { useBookingValidation } from './useBookingValidation';
import { Loader } from 'components/Loader';
import { ErrorFallback } from 'components/ErrorFallback';
import axios from 'axios';

type ServerError = { message: string };

type BookingState = {
  selectedRoomId: string | null;
  errorMessage: string | null;
  selectRoom: (id: string) => void;
  onError: (msg: string) => void;
};

function useBookingStateContext(): BookingState {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const onError = (msg: string) => {
    setErrorMessage(msg);
    setSelectedRoomId(null);
  };

  return { selectedRoomId, errorMessage, selectRoom: setSelectedRoomId, onError };
}

const BookingContext = createContext<BookingState>({
  selectedRoomId: null,
  errorMessage: null,
  selectRoom: () => {},
  onError: () => {},
});

const useBookingState = () => useContext(BookingContext);

export function AvailableRoomList() {
  const { isFilterComplete } = useBookingValidation();

  if (!isFilterComplete) return null;

  return <AvailableRoomContent />;
}

AvailableRoomList.Loader = Loader;
AvailableRoomList.Error = ErrorFallback;

function AvailableRoomContent() {
  const { filterOption } = useBookingFilter();
  const { date } = filterOption;

  useSuspenseQueries({
    queries: [
      roomsQueryOptions(),
      reservationsQueryOptions(date),
    ],
  });

  const bookingState = useBookingStateContext();

  return (
    <BookingContext.Provider value={bookingState}>
      <div css={css`padding: 0 24px;`}>
        <ErrorBanner />
        <RoomListHeader />
        <Spacing size={16} />
        <RoomList />
        <Spacing size={16} />
        <BookButton />
      </div>
    </BookingContext.Provider>
  );
}

function ErrorBanner() {
  const { errorMessage } = useBookingState();
  if (!errorMessage) return null;

  return (
    <>
      <div
        css={css`
          padding: 10px 14px; border-radius: 10px; background: ${colors.red50};
          display: flex; align-items: center; gap: 8px;
        `}
      >
        <Text typography="t7" fontWeight="medium" color={colors.red500}>{errorMessage}</Text>
      </div>
      <Spacing size={12} />
    </>
  );
}

function useAvailableRooms() {
  const { filterOption } = useBookingFilter();
  const { date, startTime, endTime, attendees, preferredFloor, equipment } = filterOption;

  const [{ data: rooms }, { data: reservations }] = useSuspenseQueries({
    queries: [roomsQueryOptions(), reservationsQueryOptions(date)],
  });

  const filters = [
    (room: Room) => room.capacity >= Number(attendees),
    (room: Room) => equipment.every(eq => room.equipment.includes(eq)),
    (room: Room) => preferredFloor === '' || room.floor === Number(preferredFloor),
    (room: Room) => !reservations.some(
      r => r.roomId === room.id && r.date === date && r.start < endTime && r.end > startTime,
    ),
  ];

  return rooms
    .filter(room => filters.every(f => f(room)))
    .sort((a, b) => a.floor !== b.floor ? a.floor - b.floor : a.name.localeCompare(b.name));
}

function RoomListHeader() {
  const availableRooms = useAvailableRooms();

  return (
    <div css={css`display: flex; align-items: baseline; gap: 6px;`}>
      <Text typography="t5" fontWeight="bold" color={colors.grey900}>
        예약 가능 회의실
      </Text>
      <Text typography="t7" fontWeight="medium" color={colors.grey500}>
        {availableRooms.length}개
      </Text>
    </div>
  );
}

function EmptyRoomList() {
  return (
    <div css={css`padding: 40px 0; text-align: center; background: ${colors.grey50}; border-radius: 14px;`}>
      <Text typography="t6" color={colors.grey500}>
        조건에 맞는 회의실이 없습니다.
      </Text>
    </div>
  );
}

function RoomList() {
  const availableRooms = useAvailableRooms();

  if (availableRooms.length === 0) return <EmptyRoomList />;

  return (
    <div css={css`display: flex; flex-direction: column; gap: 10px;`}>
      {availableRooms.map(room => (
        <RoomItem key={room.id} room={room} />
      ))}
    </div>
  );
}

function RoomItem({ room }: { room: Room }) {
  const { selectedRoomId, selectRoom } = useBookingState();
  const isSelected = selectedRoomId === room.id;
  const onSelect = () => selectRoom(room.id);

  return (
    <div
      onClick={onSelect}
      role="button"
      aria-pressed={isSelected}
      aria-label={room.name}
      css={css`
        cursor: pointer; padding: 14px 16px; border-radius: 14px;
        border: 2px solid ${isSelected ? colors.blue500 : colors.grey200};
        background: ${isSelected ? colors.blue50 : colors.white};
        transition: all 0.15s;
        &:hover { border-color: ${isSelected ? colors.blue500 : colors.grey300}; }
      `}
    >
      <ListRow
        contents={
          <ListRow.Text2Rows
            top={room.name}
            topProps={{ typography: 't6', fontWeight: 'bold', color: colors.grey900 }}
            bottom={`${room.floor}층 · ${room.capacity}명 · ${room.equipment.map(e => EQUIPMENT_LABELS[e]).join(', ')}`}
            bottomProps={{ typography: 't7', color: colors.grey600 }}
          />
        }
        right={
          isSelected ? (
            <Text typography="t7" fontWeight="bold" color={colors.blue500}>선택됨</Text>
          ) : undefined
        }
      />
    </div>
  );
}

function useCreateReservationMutation() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { onError } = useBookingState();

  return useMutation({
    mutationFn: (data: { roomId: string; date: string; start: string; end: string; attendees: number; equipment: Equipment[] }) =>
      createReservation(data),
    onSuccess: (result, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reservations.byDate(variables.date) });
      queryClient.invalidateQueries({ queryKey: queryKeys.myReservations.all });

      if (result.ok) {
        navigate('/', { state: { message: '예약이 완료되었습니다!' } });
        return;
      }

      onError(result.message);
    },
    onError: (err) => {
      const serverMessage = axios.isAxiosError<ServerError>(err)
        ? (err.response?.data.message ?? '예약에 실패했습니다.')
        : '예약에 실패했습니다.';
      onError(serverMessage);
    },
  });
}

function BookButton() {
  const { selectedRoomId, onError } = useBookingState();
  const { filterOption } = useBookingFilter();
  const { date, startTime, endTime, attendees, equipment } = filterOption;
  const createMutation = useCreateReservationMutation();

  const handleBook = () => {
    if (!selectedRoomId) {
      onError('회의실을 선택해주세요.');
      return;
    }

    createMutation.mutate({
      roomId: selectedRoomId,
      date,
      start: startTime,
      end: endTime,
      attendees: Number(attendees),
      equipment,
    });
  };

  return (
    <Button display="full" onClick={handleBook} disabled={createMutation.isPending}>
      {createMutation.isPending ? '예약 중...' : '확정'}
    </Button>
  );
}
