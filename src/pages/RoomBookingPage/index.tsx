import { css } from '@emotion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Border, Spacing, Top } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import axios from 'axios';
import { useAvailableRooms } from '../../hooks/useAvailableRooms';
import { useBookingFilters } from '../../hooks/useBookingFilters';
import { useCreateReservation } from '../../hooks/useCreateReservation';
import { useReservationsByDate, useRooms } from '../../hooks/useReservations';
import { AvailableRoomList } from '../components/AvailableRoomList';
import { BookingFilterSection } from '../components/BookingFilterSection';

const backButtonCss = css`
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  font-size: 14px;
  color: ${colors.grey600};
`;
const errorBannerCss = css`
  padding: 10px 14px;
  border-radius: 10px;
  background: ${colors.red50};
  display: flex;
  align-items: center;
  gap: 8px;
`;
const errorTextCss = css`
  color: ${colors.red500};
  font-size: 14px;
  font-weight: 500;
`;

export function RoomBookingPage() {
  const navigate = useNavigate();
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const booking = useBookingFilters();

  const { data: rooms = [] } = useRooms();
  const { data: reservations = [] } = useReservationsByDate(booking.filters.date);
  const availableRooms = useAvailableRooms(rooms, reservations, booking.filters, booking.isFilterComplete);
  const createMutation = useCreateReservation();
  const floors = [...new Set(rooms.map(r => r.floor))].sort((a, b) => a - b);

  const handleFilterChange = () => {
    setSelectedRoomId(null);
    setErrorMessage(null);
  };

  const handleBook = async () => {
    if (!selectedRoomId) return setErrorMessage('회의실을 선택해주세요.');
    if (!booking.filters.startTime || !booking.filters.endTime)
      return setErrorMessage('시작 시간과 종료 시간을 선택해주세요.');

    try {
      const result = await createMutation.mutateAsync({
        roomId: selectedRoomId,
        date: booking.filters.date,
        start: booking.filters.startTime,
        end: booking.filters.endTime,
        attendees: booking.filters.attendees,
        equipment: booking.filters.equipment,
      });
      if ('ok' in result && result.ok) return navigate('/', { state: { message: '예약이 완료되었습니다!' } });
      setErrorMessage((result as { message?: string }).message ?? '예약에 실패했습니다.');
      setSelectedRoomId(null);
    } catch (err: unknown) {
      let serverMessage = '예약에 실패했습니다.';
      if (axios.isAxiosError(err))
        serverMessage = (err.response?.data as { message?: string } | undefined)?.message ?? serverMessage;
      setErrorMessage(serverMessage);
      setSelectedRoomId(null);
    }
  };

  return (
    <div css={css({ background: colors.white, paddingBottom: 40 })}>
      <div css={css({ padding: '12px 24px 0' })}>
        <button type="button" onClick={() => navigate('/')} aria-label="뒤로가기" css={backButtonCss}>
          ← 예약 현황으로
        </button>
      </div>
      <Top.Top03 css={css({ paddingLeft: 24, paddingRight: 24 })}>예약하기</Top.Top03>

      {errorMessage && (
        <div css={css({ padding: '0 24px' })}>
          <Spacing size={12} />
          <div css={errorBannerCss}>
            <span css={errorTextCss}>{errorMessage}</span>
          </div>
        </div>
      )}

      <Spacing size={24} />

      <BookingFilterSection
        date={booking.date}
        setDate={booking.setDate}
        startTime={booking.startTime}
        setStartTime={booking.setStartTime}
        endTime={booking.endTime}
        setEndTime={booking.setEndTime}
        attendees={booking.attendees}
        setAttendees={booking.setAttendees}
        equipment={booking.equipment}
        setEquipment={booking.setEquipment}
        preferredFloor={booking.preferredFloor}
        setPreferredFloor={booking.setPreferredFloor}
        floors={floors}
        validationError={booking.validationError}
        onFilterChange={handleFilterChange}
      />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {booking.isFilterComplete && (
        <AvailableRoomList
          rooms={availableRooms}
          selectedRoomId={selectedRoomId}
          onSelect={setSelectedRoomId}
          onBook={handleBook}
          isBooking={createMutation.isLoading}
        />
      )}

      <Spacing size={24} />
    </div>
  );
}
