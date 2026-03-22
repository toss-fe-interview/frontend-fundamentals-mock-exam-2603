import { css } from '@emotion/react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Top, Spacing, Border, Button } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { formatDate } from '../utils';
import { useRooms } from '../hooks/useRooms';
import { useReservations } from '../hooks/useReservations';
import { useCreateReservation } from '../hooks/useCreateReservation';
import { FilterPanel } from '../components/FilterPanel';
import { AvailableRoomList } from '../components/AvailableRoomList';
import { MessageBanner } from '../components/MessageBanner';
import type { Equipment, FilterState, Room } from '../types';
import axios from 'axios';

function parseFiltersFromParams(searchParams: URLSearchParams): FilterState {
  return {
    date: searchParams.get('date') || formatDate(new Date()),
    startTime: searchParams.get('startTime') || '',
    endTime: searchParams.get('endTime') || '',
    attendees: Number(searchParams.get('attendees')) || 1,
    equipment: searchParams.get('equipment')
      ? searchParams.get('equipment')!.split(',').filter(Boolean) as Equipment[]
      : [],
    preferredFloor: searchParams.get('floor') ? Number(searchParams.get('floor')) : null,
  };
}

function filtersToParams(filters: FilterState): Record<string, string> {
  const params: Record<string, string> = {};
  if (filters.date) params.date = filters.date;
  if (filters.startTime) params.startTime = filters.startTime;
  if (filters.endTime) params.endTime = filters.endTime;
  if (filters.attendees > 1) params.attendees = String(filters.attendees);
  if (filters.equipment.length > 0) params.equipment = filters.equipment.join(',');
  if (filters.preferredFloor !== null) params.floor = String(filters.preferredFloor);
  return params;
}

export function RoomBookingPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState<FilterState>(() => parseFiltersFromParams(searchParams));
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // URL 쿼리 파라미터 동기화
  useEffect(() => {
    setSearchParams(filtersToParams(filters), { replace: true });
  }, [filters, setSearchParams]);

  const { rooms, floors } = useRooms();
  const { reservations } = useReservations(filters.date);
  const { createMutation } = useCreateReservation();

  // 필터 변경 시 선택 초기화
  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    setSelectedRoomId(null);
    setErrorMessage(null);
  };

  // 입력 검증
  const hasTimeInputs = filters.startTime !== '' && filters.endTime !== '';
  let validationError: string | null = null;
  if (hasTimeInputs) {
    if (filters.endTime <= filters.startTime) {
      validationError = '종료 시간은 시작 시간보다 늦어야 합니다.';
    } else if (filters.attendees < 1) {
      validationError = '참석 인원은 1명 이상이어야 합니다.';
    }
  }
  const isFilterComplete = hasTimeInputs && !validationError;

  // 필터링 + 정렬
  const availableRooms = useMemo(() => {
    if (!isFilterComplete) return [];
    return rooms
      .filter((room: Room) => {
        if (room.capacity < filters.attendees) return false;
        if (!filters.equipment.every(eq => room.equipment.includes(eq))) return false;
        if (filters.preferredFloor !== null && room.floor !== filters.preferredFloor) return false;
        const hasConflict = reservations.some(
          r => r.roomId === room.id && r.date === filters.date && r.start < filters.endTime && r.end > filters.startTime
        );
        if (hasConflict) return false;
        return true;
      })
      .sort((a: Room, b: Room) => {
        if (a.floor !== b.floor) return a.floor - b.floor;
        return a.name.localeCompare(b.name);
      });
  }, [rooms, reservations, filters, isFilterComplete]);

  const handleBook = async () => {
    if (!selectedRoomId) {
      setErrorMessage('회의실을 선택해주세요.');
      return;
    }
    if (!filters.startTime || !filters.endTime) {
      setErrorMessage('시작 시간과 종료 시간을 선택해주세요.');
      return;
    }

    try {
      const result = await createMutation.mutateAsync({
        roomId: selectedRoomId,
        date: filters.date,
        start: filters.startTime,
        end: filters.endTime,
        attendees: filters.attendees,
        equipment: filters.equipment,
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
    <div css={css`background: ${colors.white}; padding-bottom: 40px;`}>
      <div css={css`padding: 12px 24px 0;`}>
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
            &:hover { color: ${colors.grey900}; }
          `}
        >
          ← 예약 현황으로
        </button>
      </div>
      <Top.Top03 css={css`padding-left: 24px; padding-right: 24px;`}>
        예약하기
      </Top.Top03>

      {errorMessage && (
        <>
          <Spacing size={12} />
          <MessageBanner type="error" message={errorMessage} />
        </>
      )}

      <Spacing size={24} />

      <FilterPanel
        filters={filters}
        floors={floors}
        onChange={handleFilterChange}
        validationError={validationError}
      />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {isFilterComplete && (
        <>
          <AvailableRoomList
            rooms={availableRooms}
            selectedRoomId={selectedRoomId}
            onSelect={setSelectedRoomId}
          />
          <Spacing size={16} />
          <div css={css`padding: 0 24px;`}>
            <Button display="full" onClick={handleBook} disabled={createMutation.isPending}>
              {createMutation.isPending ? '예약 중...' : '확정'}
            </Button>
          </div>
        </>
      )}

      <Spacing size={24} />
    </div>
  );
}
