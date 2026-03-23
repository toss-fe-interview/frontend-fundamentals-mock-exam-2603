import { css } from '@emotion/react';
import { useNavigate } from 'react-router-dom';
import { Top, Spacing, Border, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { useRooms, useReservations, useBookingFilter, filterAvailableRooms, useCreateReservation } from 'pages/hooks';
import { FilterPanel } from 'pages/components/FilterPanel';
import { AvailableRoomList } from 'pages/components/AvailableRoomList';

export function RoomBookingPage() {
  const navigate = useNavigate();
  const {
    state, actions,
    selectedRoomId, setSelectedRoomId,
    errorMessage, setErrorMessage,
    validationError, isFilterComplete,
  } = useBookingFilter();

  const { rooms, floors } = useRooms();
  const { reservations } = useReservations(state.date);
  const availableRooms = isFilterComplete ? filterAvailableRooms(rooms, reservations, state) : [];

  const { handleBook, isLoading } = useCreateReservation(
    setErrorMessage,
    () => setSelectedRoomId(null),
  );

  const onBook = () => {
    if (!selectedRoomId) {
      setErrorMessage('회의실을 선택해주세요.');
      return;
    }
    if (!state.startTime || !state.endTime) {
      setErrorMessage('시작 시간과 종료 시간을 선택해주세요.');
      return;
    }
    handleBook({
      roomId: selectedRoomId,
      date: state.date,
      start: state.startTime,
      end: state.endTime,
      attendees: state.attendees,
      equipment: state.equipment,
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

      {errorMessage && (
        <div css={css`padding: 0 24px;`}>
          <Spacing size={12} />
          <div css={css`padding: 10px 14px; border-radius: 10px; background: ${colors.red50}; display: flex; align-items: center; gap: 8px;`}>
            <Text typography="t7" fontWeight="medium" color={colors.red500}>{errorMessage}</Text>
          </div>
        </div>
      )}

      <Spacing size={24} />

      <FilterPanel state={state} actions={actions} floors={floors} />

      {validationError && (
        <div css={css`padding: 0 24px;`}>
          <Spacing size={8} />
          <span css={css`color: ${colors.red500}; font-size: 14px;`} role="alert">{validationError}</span>
        </div>
      )}

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {isFilterComplete && (
        <AvailableRoomList
          rooms={availableRooms}
          selectedRoomId={selectedRoomId}
          onSelectRoom={setSelectedRoomId}
          onBook={onBook}
          isBooking={isLoading}
        />
      )}

      <Spacing size={24} />
    </div>
  );
}
