import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getRooms, getReservations, createReservation } from 'pages/remotes';
import axios from 'axios';

export const EQUIPMENT_LABELS: Record<string, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

export const ALL_EQUIPMENT = ['tv', 'whiteboard', 'video', 'speaker'];

export const TIME_SLOTS: string[] = [];
for (let h = 9; h <= 20; h++) {
  TIME_SLOTS.push(`${String(h).padStart(2, '0')}:00`);
  if (h < 20) {
    TIME_SLOTS.push(`${String(h).padStart(2, '0')}:30`);
  }
}

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function useRoomBooking() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const [date, setDate] = useState(searchParams.get('date') || formatDate(new Date()));
  const [startTime, setStartTime] = useState(searchParams.get('startTime') || '');
  const [endTime, setEndTime] = useState(searchParams.get('endTime') || '');
  const [attendees, setAttendees] = useState(Number(searchParams.get('attendees')) || 1);
  const [equipment, setEquipment] = useState<string[]>(
    searchParams.get('equipment') ? searchParams.get('equipment')!.split(',').filter(Boolean) : []
  );
  const [preferredFloor, setPreferredFloor] = useState<number | null>(
    searchParams.get('floor') ? Number(searchParams.get('floor')) : null
  );

  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // URL 쿼리 파라미터 동기화
  useEffect(() => {
    const params: Record<string, string> = {};
    if (date) params.date = date;
    if (startTime) params.startTime = startTime;
    if (endTime) params.endTime = endTime;
    if (attendees > 1) params.attendees = String(attendees);
    if (equipment.length > 0) params.equipment = equipment.join(',');
    if (preferredFloor !== null) params.floor = String(preferredFloor);
    setSearchParams(params, { replace: true });
  }, [date, startTime, endTime, attendees, equipment, preferredFloor, setSearchParams]);

  const { data: rooms = [] } = useQuery(['rooms'], getRooms);
  const { data: reservations = [] } = useQuery(['reservations', date], () => getReservations(date), { enabled: !!date });

  const createMutation = useMutation(
    (data: { roomId: string; date: string; start: string; end: string; attendees: number; equipment: string[] }) =>
      createReservation(data),
    {
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries(['reservations', variables.date]);
        queryClient.invalidateQueries(['myReservations']);
      },
    }
  );

  const resetSelectionAndError = () => {
    setSelectedRoomId(null);
    setErrorMessage(null);
  };

  const handleDateChange = (newDate: string) => { setDate(newDate); resetSelectionAndError(); };
  const handleStartTimeChange = (time: string) => { setStartTime(time); resetSelectionAndError(); };
  const handleEndTimeChange = (time: string) => { setEndTime(time); resetSelectionAndError(); };
  const handleAttendeesChange = (count: number) => { setAttendees(Math.max(1, count)); resetSelectionAndError(); };
  const handleFloorChange = (floor: number | null) => { setPreferredFloor(floor); resetSelectionAndError(); };
  const handleEquipmentToggle = (eq: string) => {
    const next = equipment.includes(eq) ? equipment.filter((e) => e !== eq) : [...equipment, eq];
    setEquipment(next);
    resetSelectionAndError();
  };

  let validationErrorMessage: string | null = null;
  const hasTimeInputs = startTime !== '' && endTime !== '';

  if (hasTimeInputs) {
    if (endTime <= startTime) {
      validationErrorMessage = '종료 시간은 시작 시간보다 늦어야 합니다.';
    } else if (attendees < 1) {
      validationErrorMessage = '참석 인원은 1명 이상이어야 합니다.';
    }
  }

  const hasValidationErrors = validationErrorMessage !== null;
  const isFilteringComplete = hasTimeInputs && !hasValidationErrors;

  const floors = [...new Set(rooms.map((r: { floor: number }) => r.floor))].sort((a: number, b: number) => a - b);

  // [의사코드(Pseudocode)]
  // 1. 조건이 모두 완성되었는지 확인합니다. (시간 선택 완료 및 에러 없음)
  // 2. 완성되지 않았다면 빈 배열을 반환합니다.
  // 3. 조건이 완성되었다면 전체 방 목록에서 다음 기준에 따라 필터링합니다:
  //    a. 참석 인원을 수용할 수 있는지 확인 (capacity >= attendees)
  //    b. 선택된 장비가 방에 모두 있는지 확인 (every equipment included)
  //    c. 선호 층이 선택되었다면 해당 층인지 확인 (floor === preferredFloor)
  //    d. 선택된 시간에 이미 예약된 내역(충돌)이 있는지 확인 (시간 범위가 겹치는지 체크)
  // 4. 필터링된 방 목록을 층수 오름차순, 이름 오름차순으로 정렬합니다.

  const availableRooms = isFilteringComplete
    ? rooms
        .filter((room: { id: string; capacity: number; equipment: string[]; floor: number }) => {
          if (room.capacity < attendees) return false;
          if (!equipment.every(eq => room.equipment.includes(eq))) return false;
          if (preferredFloor !== null && room.floor !== preferredFloor) return false;

          const hasConflict = reservations.some(
            (r: { roomId: string; date: string; start: string; end: string }) =>
              r.roomId === room.id && r.date === date && r.start < endTime && r.end > startTime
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
    if (!startTime || !endTime) {
      setErrorMessage('시작 시간과 종료 시간을 선택해주세요.');
      return;
    }

    try {
      const result = await createMutation.mutateAsync({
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

  return {
    date,
    startTime,
    endTime,
    attendees,
    equipment,
    preferredFloor,
    selectedRoomId,
    errorMessage,

    handleDateChange,
    handleStartTimeChange,
    handleEndTimeChange,
    handleAttendeesChange,
    handleFloorChange,
    handleEquipmentToggle,
    setSelectedRoomId,
    handleBook,

    floors,
    availableRooms,
    validationErrorMessage,
    hasValidationErrors,
    isFilteringComplete,
    isBookingInProgress: createMutation.isLoading,
  };
}
