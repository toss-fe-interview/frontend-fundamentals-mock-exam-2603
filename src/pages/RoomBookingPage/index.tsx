import { css } from '@emotion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Top, Spacing, Border, Button, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { type Room, filterByCapacity, filterByEquipment, filterByFloor } from 'models/room.model';
import { validateTimeRange, hasTimeConflict } from 'models/reservation.model';
import { reservationsQueryOptions } from 'queries/reservations-query-options';
import { useCreateReservationMutation } from 'queries/create-reservation-mutation-options';
import { useBookingDate } from 'hooks/use-booking-date';
import { useBookingStartTime, useBookingEndTime } from 'hooks/use-booking-time';
import { useBookingAttendees } from 'hooks/use-booking-attendees';
import { useBookingEquipment } from 'hooks/use-booking-equipment';
import { useBookingFloor } from 'hooks/use-booking-floor';
import { useSelectedRoomId } from 'hooks/use-selected-room-id';
import { BookingFilters } from 'components/BookingFilters';
import { RoomList } from 'components/RoomList';

export function RoomBookingPage() {
  const navigate = useNavigate();

  const [date] = useBookingDate();
  const [startTime] = useBookingStartTime();
  const [endTime] = useBookingEndTime();
  const [attendees] = useBookingAttendees();
  const [equipment] = useBookingEquipment();
  const [preferredFloor] = useBookingFloor();
  const [selectedRoomId] = useSelectedRoomId();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: reservations = [] } = useQuery(reservationsQueryOptions(date));

  const createMutation = useCreateReservationMutation({
    onSuccess: () => navigate('/', { state: { message: '예약이 완료되었습니다!' } }),
    onError: (msg) => setErrorMessage(msg),
  });

  const hasTimeInputs = startTime !== '' && endTime !== '';
  const validationError = hasTimeInputs ? validateTimeRange(startTime, endTime, attendees) : null;
  const isFilterComplete = hasTimeInputs && !validationError;

  const handleBook = () => {
    if (!selectedRoomId) {
      setErrorMessage('회의실을 선택해주세요.');
      return;
    }
    if (!startTime || !endTime) {
      setErrorMessage('시작 시간과 종료 시간을 선택해주세요.');
      return;
    }
    createMutation.mutate({
      roomId: selectedRoomId,
      date,
      start: startTime,
      end: endTime,
      attendees,
      equipment,
    });
  };

  return (
    <div css={css`background: ${colors.white}; padding-bottom: 40px;`}>
      <div css={css`padding: 12px 24px 0;`}>
        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label="뒤로가기"
          css={css`
            background: none; border: none; padding: 0; cursor: pointer; font-size: 14px;
            color: ${colors.grey600}; &:hover { color: ${colors.grey900}; }
          `}
        >
          ← 예약 현황으로
        </button>
      </div>

      <Top.Top03 css={css`padding-left: 24px; padding-right: 24px;`}>
        예약하기
      </Top.Top03>

      <Spacing size={24} />

      <BookingFilters />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {isFilterComplete && (
        <div css={css`padding: 0 24px;`}>
          <div css={css`display: flex; align-items: baseline; gap: 6px;`}>
            <Text typography="t5" fontWeight="bold" color={colors.grey900}>
              예약 가능 회의실
            </Text>
          </div>

          <Spacing size={16} />

          <RoomList
            filters={[
              (room: Room) => filterByCapacity(room, attendees),
              (room: Room) => filterByEquipment(room, equipment),
              (room: Room) => filterByFloor(room, preferredFloor),
              (room: Room) => !hasTimeConflict(reservations, room.id, date, startTime, endTime),
            ]}
          />

          <Spacing size={16} />

          {errorMessage && (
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
          )}

          <Button display="full" onClick={handleBook} disabled={createMutation.isPending}>
            {createMutation.isPending ? '예약 중...' : '확정'}
          </Button>
        </div>
      )}

      <Spacing size={24} />
    </div>
  );
}
