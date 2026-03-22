import { css } from '@emotion/react';
import { Border, Spacing, Text, Top } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { useReservationsByDateQuery } from 'pages/ReservationStatusPage/hooks/useReservationsByDateQuery';
import { useRoomsQuery } from 'pages/ReservationStatusPage/hooks/useRoomsQuery';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AvailableRoomsSection from './components/AvailableRoomsSection';
import BookingDateTimeFields from './components/BookingDateTimeFields';
import BookingOptionFields from './components/BookingOptionFields';
import { useBookingFiltersState } from './hooks/useBookingFiltersState';
import { useBookingSubmission } from './hooks/useBookingSubmission';
import { getAvailableFloors, getAvailableRooms, validateBookingFilters } from './utils/bookingFilters';

export function RoomBookingPage() {
  const navigate = useNavigate();

  const {
    attendees,
    changeAttendees,
    changeDate,
    changeEndTime,
    changePreferredFloor,
    changeStartTime,
    date,
    endTime,
    equipment,
    preferredFloor,
    startTime,
    toggleEquipment,
  } = useBookingFiltersState();
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  const { rooms } = useRoomsQuery();
  const { reservations } = useReservationsByDateQuery(date);
  const { clearErrorMessage, errorMessage, handleBook, isPending } = useBookingSubmission({
    attendees,
    date,
    endTime,
    equipment,
    onResetSelection: () => setSelectedRoomId(null),
    selectedRoomId,
    startTime,
  });

  // 필터 변경 시 선택 초기화
  const handleFilterChange = () => {
    setSelectedRoomId(null);
    clearErrorMessage();
  };

  const updateFilter =
    <T,>(changeValue: (value: T) => void) =>
    (value: T) => {
      changeValue(value);
      handleFilterChange();
    };

  const { isFilterComplete, validationError } = validateBookingFilters({
    attendees,
    endTime,
    startTime,
  });

  const floors = getAvailableFloors(rooms);
  const availableRooms = getAvailableRooms({
    attendees,
    date,
    endTime,
    equipment,
    isFilterComplete,
    preferredFloor,
    reservations,
    rooms,
    startTime,
  });

  return (
    <div
      css={css`
        background: ${colors.white};
        padding-bottom: 40px;
      `}
    >
      <div
        css={css`
          padding: 12px 24px 0;
        `}
      >
        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label="뒤로가기"
          css={css`
            background: none;
            border: none;
            padding: 0;
            cursor: pointer;
            font-size: 14px;
            color: ${colors.grey600};
            &:hover {
              color: ${colors.grey900};
            }
          `}
        >
          ← 예약 현황으로
        </button>
      </div>
      <Top.Top03
        css={css`
          padding-left: 24px;
          padding-right: 24px;
        `}
      >
        예약하기
      </Top.Top03>

      {errorMessage && (
        <div
          css={css`
            padding: 0 24px;
          `}
        >
          <Spacing size={12} />
          <div
            css={css`
              padding: 10px 14px;
              border-radius: 10px;
              background: ${colors.red50};
              display: flex;
              align-items: center;
              gap: 8px;
            `}
          >
            <Text typography="t7" fontWeight="medium" color={colors.red500}>
              {errorMessage}
            </Text>
          </div>
        </div>
      )}

      <Spacing size={24} />

      {/* 예약 조건 입력 */}
      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 조건
        </Text>
        <Spacing size={16} />
        <BookingDateTimeFields
          date={date}
          endTime={endTime}
          onDateChange={updateFilter(changeDate)}
          onEndTimeChange={updateFilter(changeEndTime)}
          onStartTimeChange={updateFilter(changeStartTime)}
          startTime={startTime}
        />
        <Spacing size={14} />
        <BookingOptionFields
          attendees={attendees}
          equipment={equipment}
          floors={floors}
          onAttendeesChange={updateFilter(changeAttendees)}
          onEquipmentToggle={updateFilter(toggleEquipment)}
          onPreferredFloorChange={updateFilter(changePreferredFloor)}
          preferredFloor={preferredFloor}
        />
        {validationError && (
          <>
            <Spacing size={8} />
            <span
              css={css`
                color: ${colors.red500};
                font-size: 14px;
              `}
              role="alert"
            >
              {validationError}
            </span>
          </>
        )}
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {/* 예약 가능 회의실 목록 */}
      {isFilterComplete && (
        <div
          css={css`
            padding: 0 24px;
          `}
        >
          <AvailableRoomsSection
            availableRooms={availableRooms}
            isPending={isPending}
            onBook={handleBook}
            onSelectRoom={setSelectedRoomId}
            selectedRoomId={selectedRoomId}
          />
        </div>
      )}

      <Spacing size={24} />
    </div>
  );
}
