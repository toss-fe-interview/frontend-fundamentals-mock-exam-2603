import { css } from '@emotion/react';
import { Border, Spacing, Text, Top } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import axios from 'axios';
import { useReservationsByDateQuery } from 'pages/ReservationStatusPage/hooks/useReservationsByDateQuery';
import { useRoomsQuery } from 'pages/ReservationStatusPage/hooks/useRoomsQuery';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AvailableRoomsSection from './components/AvailableRoomsSection';
import BookingFiltersSection from './components/BookingFiltersSection';
import { useBookingFiltersState } from './hooks/useBookingFiltersState';
import { useCreateReservationMutation } from './hooks/useCreateReservationMutation';
import { getAvailableFloors, getAvailableRooms, validateBookingFilters } from './utils/bookingFilters';

export function RoomBookingPage() {
  const navigate = useNavigate();

  const {
    attendees,
    date,
    endTime,
    equipment,
    preferredFloor,
    setAttendees,
    setDate,
    setEndTime,
    setEquipment,
    setPreferredFloor,
    startTime,
    setStartTime,
  } = useBookingFiltersState();
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { rooms } = useRoomsQuery();
  const { reservations } = useReservationsByDateQuery(date);
  const { createReservation, isPending } = useCreateReservationMutation();

  // 필터 변경 시 선택 초기화
  const handleFilterChange = () => {
    setSelectedRoomId(null);
    setErrorMessage(null);
  };

  const handleDateChange = (value: string) => {
    setDate(value);
    handleFilterChange();
  };

  const handleStartTimeChange = (value: string) => {
    setStartTime(value);
    handleFilterChange();
  };

  const handleEndTimeChange = (value: string) => {
    setEndTime(value);
    handleFilterChange();
  };

  const handleAttendeesChange = (value: number) => {
    setAttendees(value);
    handleFilterChange();
  };

  const handlePreferredFloorChange = (value: number | null) => {
    setPreferredFloor(value);
    handleFilterChange();
  };

  const handleEquipmentToggle = (equipmentName: string) => {
    const nextEquipment = equipment.includes(equipmentName)
      ? equipment.filter(item => item !== equipmentName)
      : [...equipment, equipmentName];

    setEquipment(nextEquipment);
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

  const handleBook = async () => {
    if (!selectedRoomId) {
      setErrorMessage('회의실을 선택해주세요.');
      return;
    }
    if (!startTime || !endTime) {
      setErrorMessage('시작 시간과 종료 시간을 선택해주세요.');
      return;
    }

    try {
      const result = await createReservation({
        roomId: selectedRoomId,
        date,
        start: startTime,
        end: endTime,
        attendees,
        equipment,
      });

      if ('ok' in result && result.ok) {
        navigate('/', { state: { message: '예약이 완료되었습니다!' } });
        return;
      }

      const errResult = result as { message?: string };
      setErrorMessage(errResult.message ?? '예약에 실패했습니다.');
      setSelectedRoomId(null);
    } catch (err: unknown) {
      let serverMessage = '예약에 실패했습니다.';
      if (axios.isAxiosError(err)) {
        const data = err.response?.data as { message?: string } | undefined;
        serverMessage = data?.message ?? serverMessage;
      }
      setErrorMessage(serverMessage);
      setSelectedRoomId(null);
    }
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
        <BookingFiltersSection
          attendees={attendees}
          date={date}
          endTime={endTime}
          equipment={equipment}
          floors={floors}
          onAttendeesChange={handleAttendeesChange}
          onDateChange={handleDateChange}
          onEndTimeChange={handleEndTimeChange}
          onEquipmentToggle={handleEquipmentToggle}
          onPreferredFloorChange={handlePreferredFloorChange}
          onStartTimeChange={handleStartTimeChange}
          preferredFloor={preferredFloor}
          startTime={startTime}
          validationError={validationError}
        />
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
