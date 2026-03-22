import { css } from '@emotion/react';
import { useNavigate } from 'react-router-dom';
import { Top, Spacing, Border } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { formatDate } from 'features/reservation/lib/date';
import { AvailableRoomsSection } from './components/AvailableRoomsSection';
import { BookingErrorBanner } from './components/BookingErrorBanner';
import { BookingFiltersSection } from './components/BookingFiltersSection';
import { useRoomBookingAvailability } from './hooks/useRoomBookingAvailability';
import { useRoomBookingData } from './hooks/useRoomBookingData';
import { useRoomBookingFilters } from './hooks/useRoomBookingFilters';
import { useRoomBookingSubmission } from './hooks/useRoomBookingSubmission';

export function RoomBookingPage() {
  const navigate = useNavigate();
  const {
    filters,
    selectedRoomId,
    errorMessage,
    setDate,
    setStartTime,
    setEndTime,
    setAttendees,
    toggleEquipment,
    setPreferredFloor,
    setSelectedRoomId,
    clearSelectedRoom,
    setErrorMessage,
  } = useRoomBookingFilters();
  const { rooms, reservations } = useRoomBookingData(filters.date);
  const { floors, validationError, isFilterComplete, availableRooms } = useRoomBookingAvailability({
    rooms,
    reservations,
    filters,
  });
  const { isSubmitting, submitRoomBooking } = useRoomBookingSubmission();
  const minDate = formatDate(new Date());

  const handleBook = async () => {
    await submitRoomBooking({
      booking: {
        roomId: selectedRoomId ?? '',
        date: filters.date,
        start: filters.startTime,
        end: filters.endTime,
        attendees: filters.attendees,
        equipment: filters.equipment,
      },
      selectedRoomId,
      setErrorMessage,
      clearSelectedRoom,
    });
  };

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

      <BookingErrorBanner message={errorMessage} />

      <Spacing size={24} />

      <BookingFiltersSection
        filters={filters}
        minDate={minDate}
        floors={floors}
        validationError={validationError}
        onDateChange={setDate}
        onStartTimeChange={setStartTime}
        onEndTimeChange={setEndTime}
        onAttendeesChange={setAttendees}
        onPreferredFloorChange={setPreferredFloor}
        onToggleEquipment={toggleEquipment}
      />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {isFilterComplete && (
        <AvailableRoomsSection
          rooms={availableRooms}
          selectedRoomId={selectedRoomId}
          isSubmitting={isSubmitting}
          onSelectRoom={setSelectedRoomId}
          onSubmit={() => {
            void handleBook();
          }}
        />
      )}

      <Spacing size={24} />
    </div>
  );
}
