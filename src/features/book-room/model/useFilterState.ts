import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Equipment } from 'shared/constants/reservation';
import { formatDate } from 'shared/lib/date';

export function useFilterState() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [date, setDateRaw] = useState(searchParams.get('date') || formatDate(new Date()));
  const [startTime, setStartTimeRaw] = useState(searchParams.get('startTime') || '');
  const [endTime, setEndTimeRaw] = useState(searchParams.get('endTime') || '');
  const [attendees, setAttendeesRaw] = useState(Number(searchParams.get('attendees')) || 1);
  const [equipment, setEquipmentRaw] = useState<Equipment[]>(
    searchParams.get('equipment') ? (searchParams.get('equipment')!.split(',').filter(Boolean) as Equipment[]) : []
  );
  const [preferredFloor, setPreferredFloorRaw] = useState<number | null>(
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

  const resetSelection = () => {
    setSelectedRoomId(null);
    setErrorMessage(null);
  };

  // 필터 변경 시 선택 초기화를 포함한 setter
  const setDate = (v: string) => {
    setDateRaw(v);
    resetSelection();
  };
  const setStartTime = (v: string) => {
    setStartTimeRaw(v);
    resetSelection();
  };
  const setEndTime = (v: string) => {
    setEndTimeRaw(v);
    resetSelection();
  };
  const setAttendees = (v: number) => {
    setAttendeesRaw(v);
    resetSelection();
  };
  const setEquipment = (v: Equipment[]) => {
    setEquipmentRaw(v);
    resetSelection();
  };
  const setPreferredFloor = (v: number | null) => {
    setPreferredFloorRaw(v);
    resetSelection();
  };

  // 입력 검증
  let validationError: string | null = null;
  const hasTimeInputs = startTime !== '' && endTime !== '';
  if (hasTimeInputs) {
    if (endTime <= startTime) {
      validationError = '종료 시간은 시작 시간보다 늦어야 합니다.';
    } else if (attendees < 1) {
      validationError = '참석 인원은 1명 이상이어야 합니다.';
    }
  }
  const isFilterComplete = hasTimeInputs && !validationError;

  return {
    date,
    startTime,
    endTime,
    attendees,
    equipment,
    preferredFloor,
    validationError,
    isFilterComplete,
    selectedRoomId,
    errorMessage,
    setDate,
    setStartTime,
    setEndTime,
    setAttendees,
    setEquipment,
    setPreferredFloor,
    setSelectedRoomId,
    setErrorMessage,
  };
}
