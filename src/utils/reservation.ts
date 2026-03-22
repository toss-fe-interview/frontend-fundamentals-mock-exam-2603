import type { Reservation } from '@/types/reservation.types';

/** 예약 폼 스냅샷 — URL 쿼리 파싱 결과와 직렬화 입력에 공통 */
export type ReservationFormStateFromUrl = {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: string[];
  preferredFloor: number | null;
};

/** 쿼리스트링에서 예약 폼 초기 상태 복원 */
export function parseReservationSearchParams(
  params: URLSearchParams,
  fallbackDate: string
): ReservationFormStateFromUrl {
  const dateParam = params.get('date');
  const date = dateParam && dateParam.length > 0 ? dateParam : fallbackDate;

  const equipmentRaw = params.get('equipment');
  const equipment = equipmentRaw && equipmentRaw.length > 0 ? equipmentRaw.split(',').filter(Boolean) : [];

  const floorRaw = params.get('floor');
  const preferredFloor = floorRaw !== null && floorRaw !== '' ? Number(floorRaw) : null;

  const attendeesRaw = params.get('attendees');
  const attendeesParsed = attendeesRaw !== null && attendeesRaw !== '' ? Number(attendeesRaw) : NaN;
  const attendees = Number.isFinite(attendeesParsed) && attendeesParsed >= 1 ? attendeesParsed : 1;

  return {
    date,
    startTime: params.get('startTime') ?? '',
    endTime: params.get('endTime') ?? '',
    attendees,
    equipment,
    preferredFloor,
  };
}

/** 현재 폼 상태를 setSearchParams에 넣을 객체로 변환 */
export function serializeReservationSearchParams(state: ReservationFormStateFromUrl): Record<string, string> {
  const params: Record<string, string> = {};
  if (state.date) params.date = state.date;
  if (state.startTime) params.startTime = state.startTime;
  if (state.endTime) params.endTime = state.endTime;
  if (state.attendees > 1) params.attendees = String(state.attendees);
  if (state.equipment.length > 0) params.equipment = state.equipment.join(',');
  if (state.preferredFloor !== null) params.floor = String(state.preferredFloor);
  return params;
}

/** 예약 조건(시간·인원) 검증 메시지; 통과 시 null */
export function getReservationFormValidationError(input: {
  startTime: string;
  endTime: string;
  attendees: number;
}): string | null {
  const hasTimeInputs = input.startTime !== '' && input.endTime !== '';
  if (!hasTimeInputs) return null;
  if (input.endTime <= input.startTime) return '종료 시간은 시작 시간보다 늦어야 합니다.';
  if (input.attendees < 1) return '참석 인원은 1명 이상이어야 합니다.';
  return null;
}

/** 특정 회의실·날짜·요청 시간대와 기존 예약이 겹치는지 */
export function isReservationOverlapped(params: {
  reservation: Reservation;
  roomId: string;
  date: string;
  startTime: string;
  endTime: string;
}): boolean {
  const { reservation, roomId, date, startTime, endTime } = params;
  return (
    reservation.roomId === roomId &&
    reservation.date === date &&
    reservation.start < endTime &&
    reservation.end > startTime
  );
}

/**
 * 예약 완료 후 navigate 시 넘긴 `location.state`에서 성공 문구(`message`)만 추출.
 */
export function getReservationSuccessMessage(state: unknown): string | null {
  if (typeof state !== 'object' || state === null) return null;
  if (!('message' in state)) return null;

  const message = Reflect.get(state, 'message');
  return typeof message === 'string' && message.length > 0 ? message : null;
}
