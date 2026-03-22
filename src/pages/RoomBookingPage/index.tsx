import { css } from '@emotion/react';
import { useNavigate } from 'react-router-dom';
import { Top, Spacing, Border, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { useBookRoom, FilterPanel, AvailableRoomList } from 'features/book-room';

export function RoomBookingPage() {
  const navigate = useNavigate();
  const booking = useBookRoom();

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

      {booking.errorMessage && (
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
              {booking.errorMessage}
            </Text>
          </div>
        </div>
      )}

      <Spacing size={24} />

      <FilterPanel
        date={booking.date}
        startTime={booking.startTime}
        endTime={booking.endTime}
        attendees={booking.attendees}
        equipment={booking.equipment}
        preferredFloor={booking.preferredFloor}
        floors={booking.floors}
        validationError={booking.validationError}
        onDateChange={booking.setDate}
        onStartTimeChange={booking.setStartTime}
        onEndTimeChange={booking.setEndTime}
        onAttendeesChange={booking.setAttendees}
        onEquipmentChange={booking.setEquipment}
        onFloorChange={booking.setPreferredFloor}
      />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {booking.isFilterComplete && (
        <AvailableRoomList
          rooms={booking.availableRooms}
          selectedRoomId={booking.selectedRoomId}
          isLoading={booking.isLoading}
          onSelectRoom={booking.setSelectedRoomId}
          onBook={booking.handleBook}
        />
      )}

      <Spacing size={24} />
    </div>
  );
}
