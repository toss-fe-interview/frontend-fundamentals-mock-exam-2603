import { useCallback, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { formatDate } from '../utils';

interface FilterState {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: string[];
  preferredFloor: number | null;
}

export function useBookingForm() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [date, _setDate] = useState(searchParams.get('date') || formatDate(new Date()));
  const [startTime, _setStartTime] = useState(searchParams.get('startTime') || '');
  const [endTime, _setEndTime] = useState(searchParams.get('endTime') || '');
  const [attendees, _setAttendees] = useState(Number(searchParams.get('attendees')) || 1);
  const [equipment, _setEquipment] = useState<string[]>(
    searchParams.get('equipment') ? searchParams.get('equipment')!.split(',').filter(Boolean) : []
  );
  const [preferredFloor, _setPreferredFloor] = useState<number | null>(
    searchParams.get('floor') ? Number(searchParams.get('floor')) : null
  );
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // ref를 사용하여 항상 최신 필터 상태를 참조 (stale closure 방지)
  const filtersRef = useRef<FilterState>({ date, startTime, endTime, attendees, equipment, preferredFloor });
  filtersRef.current = { date, startTime, endTime, attendees, equipment, preferredFloor };

  const syncUrl = useCallback(
    (overrides: Partial<FilterState>) => {
      const s = { ...filtersRef.current, ...overrides };
      const params: Record<string, string> = {};
      if (s.date) params.date = s.date;
      if (s.startTime) params.startTime = s.startTime;
      if (s.endTime) params.endTime = s.endTime;
      if (s.attendees > 1) params.attendees = String(s.attendees);
      if (s.equipment.length > 0) params.equipment = s.equipment.join(',');
      if (s.preferredFloor !== null) params.floor = String(s.preferredFloor);
      setSearchParams(params, { replace: true });
    },
    [setSearchParams]
  );

  // --- 래핑된 setter: 상태 변경 + URL 동기화 + 선택 초기화를 하나로 ---
  const setDate = useCallback(
    (val: string) => {
      _setDate(val);
      syncUrl({ date: val });
      setSelectedRoomId(null);
      setErrorMessage(null);
    },
    [syncUrl]
  );

  const setStartTime = useCallback(
    (val: string) => {
      _setStartTime(val);
      syncUrl({ startTime: val });
      setSelectedRoomId(null);
      setErrorMessage(null);
    },
    [syncUrl]
  );

  const setEndTime = useCallback(
    (val: string) => {
      _setEndTime(val);
      syncUrl({ endTime: val });
      setSelectedRoomId(null);
      setErrorMessage(null);
    },
    [syncUrl]
  );

  const setAttendees = useCallback(
    (val: number) => {
      _setAttendees(val);
      syncUrl({ attendees: val });
      setSelectedRoomId(null);
      setErrorMessage(null);
    },
    [syncUrl]
  );

  const setEquipment = useCallback(
    (val: string[]) => {
      _setEquipment(val);
      syncUrl({ equipment: val });
      setSelectedRoomId(null);
      setErrorMessage(null);
    },
    [syncUrl]
  );

  const setPreferredFloor = useCallback(
    (val: number | null) => {
      _setPreferredFloor(val);
      syncUrl({ preferredFloor: val });
      setSelectedRoomId(null);
      setErrorMessage(null);
    },
    [syncUrl]
  );

  // --- 입력 검증 (렌더 시점에 파생 — Effect가 아님) ---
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
    filters: { date, startTime, endTime, attendees, equipment, preferredFloor },
    setters: { setDate, setStartTime, setEndTime, setAttendees, setEquipment, setPreferredFloor },
    selection: { selectedRoomId, setSelectedRoomId },
    validation: { validationError, isFilterComplete },
    error: { errorMessage, setErrorMessage },
  };
}
