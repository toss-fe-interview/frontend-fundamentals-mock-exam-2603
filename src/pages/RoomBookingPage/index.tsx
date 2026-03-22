import { css } from '@emotion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Top, Spacing, Border, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { useRooms, useReservations } from 'hooks/queries';
import { useCreateReservation } from 'hooks/mutations';
import axios from 'axios';
import { formatDate } from 'utils/date';
import { MessageBanner } from 'components/MessageBanner';
import { AvailableRoomList, BookingFilterForm } from './components';
import type { FilterValues } from './components/BookingFilterForm';

function parseInitialFilters(): FilterValues & { isComplete: boolean } {
  const params = new URLSearchParams(window.location.search);
  const date = params.get('date') || formatDate(new Date());
  const startTime = params.get('startTime') || '';
  const endTime = params.get('endTime') || '';
  const attendees = Number(params.get('attendees')) || 1;
  const equipment = params.get('equipment') ? params.get('equipment')!.split(',').filter(Boolean) : [];
  const preferredFloor = params.get('floor') ? Number(params.get('floor')) : null;

  const hasTime = startTime !== '' && endTime !== '';
  const isComplete = hasTime && endTime > startTime && attendees >= 1;

  return { date, startTime, endTime, attendees, equipment, preferredFloor, isComplete };
}

export function RoomBookingPage() {
  const navigate = useNavigate();

  const [filterValues, setFilterValues] = useState(parseInitialFilters);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: rooms = [] } = useRooms();
  const { data: reservations = [] } = useReservations(filterValues.date);

  const createMutation = useCreateReservation();

  const handleFilterChange = (filters: FilterValues & { isComplete: boolean }) => {
    setFilterValues(filters);
    setSelectedRoomId(null);
    setErrorMessage(null);
  };

  // 필터링
  const floors = [...new Set(rooms.map((r: { floor: number }) => r.floor))].sort((a: number, b: number) => a - b);

  const availableRooms = filterValues.isComplete
    ? rooms
        .filter((room: { id: string; capacity: number; equipment: string[]; floor: number }) => {
          if (room.capacity < filterValues.attendees) return false;
          if (!filterValues.equipment.every(eq => room.equipment.includes(eq))) return false;
          if (filterValues.preferredFloor !== null && room.floor !== filterValues.preferredFloor) return false;
          const hasConflict = reservations.some(
            (r: { roomId: string; date: string; start: string; end: string }) =>
              r.roomId === room.id &&
              r.date === filterValues.date &&
              r.start < filterValues.endTime &&
              r.end > filterValues.startTime
          );
          if (hasConflict) return false;
          return true;
        })
        .sort((a: { floor: number; name: string }, b: { floor: number; name: string }) => {
          if (a.floor !== b.floor) return a.floor - b.floor;
          return a.name.localeCompare(b.name);
        })
    : [];

  const handleBook = async () => {
    if (!selectedRoomId) {
      setErrorMessage('회의실을 선택해주세요.');
      return;
    }
    if (!filterValues.startTime || !filterValues.endTime) {
      setErrorMessage('시작 시간과 종료 시간을 선택해주세요.');
      return;
    }

    try {
      const result = await createMutation.mutateAsync({
        roomId: selectedRoomId,
        date: filterValues.date,
        start: filterValues.startTime,
        end: filterValues.endTime,
        attendees: filterValues.attendees,
        equipment: filterValues.equipment,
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
    <div css={containerStyle}>
      <div css={backButtonWrapperStyle}>
        <button type="button" onClick={() => navigate('/')} aria-label="뒤로가기" css={backButtonStyle}>
          ← 예약 현황으로
        </button>
      </div>
      <Top.Top03 css={topPaddingStyle}>예약하기</Top.Top03>

      {errorMessage && (
        <div css={sectionStyle}>
          <Spacing size={12} />
          <MessageBanner message={{ type: 'error', text: errorMessage }} />
        </div>
      )}

      <Spacing size={24} />

      {/* 예약 조건 입력 */}
      <div css={sectionStyle}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 조건
        </Text>
        <Spacing size={16} />

        <BookingFilterForm
          floors={floors}
          onFilterChange={handleFilterChange}
        />
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {/* 예약 가능 회의실 목록 */}
      {filterValues.isComplete && (
        <div css={sectionStyle}>
          <AvailableRoomList
            rooms={availableRooms}
            selectedRoomId={selectedRoomId}
            onSelect={setSelectedRoomId}
            onBook={handleBook}
            isBooking={createMutation.isLoading}
          />
        </div>
      )}

      <Spacing size={24} />
    </div>
  );
}

const containerStyle = css`
  background: ${colors.white};
  padding-bottom: 40px;
`;

const backButtonWrapperStyle = css`
  padding: 12px 24px 0;
`;

const backButtonStyle = css`
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  font-size: 14px;
  color: ${colors.grey600};
  &:hover {
    color: ${colors.grey900};
  }
`;

const topPaddingStyle = css`
  padding-left: 24px;
  padding-right: 24px;
`;

const sectionStyle = css`
  padding: 0 24px;
`;
