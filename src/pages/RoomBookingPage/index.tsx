import { css } from '@emotion/react';
import { useNavigate } from 'react-router-dom';
import { Top, Spacing, Border, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { useRoomBooking } from './useRoomBooking';
import { FilterPanel } from './FilterPanel';
import { AvailableRoomList } from './AvailableRoomList';

export function RoomBookingPage() {
  const navigate = useNavigate();
  const {
    filterValues,
    setFilterValues,
    floors,
    availableRooms,
    selectedRoomId,
    setSelectedRoomId,
    errorMessage,
    validationError,
    isFilterComplete,
    isBooking,
    resetSelection,
    handleBook,
  } = useRoomBooking();

  const handleFilterChange = (next: Partial<typeof filterValues>) => {
    const { setDate, setStartTime, setEndTime, setAttendees, setEquipment, setPreferredFloor } = setFilterValues;
    if (next.date !== undefined) setDate(next.date);
    if (next.startTime !== undefined) setStartTime(next.startTime);
    if (next.endTime !== undefined) setEndTime(next.endTime);
    if (next.attendees !== undefined) setAttendees(next.attendees);
    if (next.equipment !== undefined) setEquipment(next.equipment);
    if ('preferredFloor' in next) setPreferredFloor(next.preferredFloor ?? null);
    resetSelection();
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

      {errorMessage && (
        <div css={css`padding: 0 24px;`}>
          <Spacing size={12} />
          <div
            css={css`
              padding: 10px 14px; border-radius: 10px; background: ${colors.red50};
              display: flex; align-items: center; gap: 8px;
            `}
          >
            <Text typography="t7" fontWeight="medium" color={colors.red500}>{errorMessage}</Text>
          </div>
        </div>
      )}

      <Spacing size={24} />

      <FilterPanel
        values={filterValues}
        floors={floors}
        validationError={validationError}
        onChange={handleFilterChange}
      />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {isFilterComplete && (
        <AvailableRoomList
          rooms={availableRooms}
          selectedRoomId={selectedRoomId}
          isBooking={isBooking}
          onSelect={setSelectedRoomId}
          onBook={handleBook}
        />
      )}

      <Spacing size={24} />
    </div>
  );
}
