import { css } from '@emotion/react';
import { useNavigate } from 'react-router-dom';
import { Top, Spacing, Border } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { useReservations, useRooms } from 'pages/hooks/queries';
import { BookingFilterSection } from './components/BookingFilterSection';
import { AvailableRoomList } from './components/AvailableRoomList';
import { useBookingFilters } from './hooks/useBookingFilters';
import { useBooking } from './hooks/useBooking';
import { MessageBanner } from 'pages/components/MessageBanner';
import { getFloors, getAvailableRooms, validateBookingFilters } from './utils/filterRooms';

export function RoomBookingPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useBookingFilters();
  const { selectedRoomId, setSelectedRoomId, errorMessage, isBooking, clearSelection, handleBook } =
    useBooking(filters);

  const { data: rooms = [] } = useRooms();
  const { data: reservations = [] } = useReservations(filters.date);

  const handleFilterChange = <K extends keyof typeof filters>(key: K, value: (typeof filters)[K]) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    clearSelection();
  };

  const validationError = validateBookingFilters(filters);
  const isFilterComplete = Boolean(filters.startTime && filters.endTime) && validationError === null;

  const floors = getFloors(rooms);
  const availableRooms = isFilterComplete ? getAvailableRooms(rooms, reservations, filters) : [];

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

      {errorMessage && <MessageBanner type="error" text={errorMessage} />}

      <Spacing size={24} />

      <BookingFilterSection
        filters={filters}
        floors={floors}
        validationError={validationError}
        onFilterChange={handleFilterChange}
      />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {isFilterComplete && (
        <AvailableRoomList
          rooms={availableRooms}
          selectedRoomId={selectedRoomId}
          onSelectRoom={setSelectedRoomId}
          onBook={handleBook}
          isBooking={isBooking}
        />
      )}

      <Spacing size={24} />
    </div>
  );
}
