export interface RoomBookingFilter {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: string[];
  preferredFloor: number | null;
}

export function validateBookingFilter(filter: RoomBookingFilter): string | null {
  const { startTime, endTime, attendees } = filter;

  const hasTimeInputs = startTime !== '' && endTime !== '';
  if (!hasTimeInputs) return null; // 시간 입력 전까지는 검증하지 않음

  if (endTime <= startTime) {
    return '종료 시간은 시작 시간보다 늦어야 합니다.';
  }

  if (attendees < 1) {
    return '참석 인원은 1명 이상이어야 합니다.';
  }

  return null;
}

export function validateBookingSelection(
  selectedRoomId: string | null,
  startTime: string,
  endTime: string
): string | null {
  if (!selectedRoomId) {
    return '회의실을 선택해주세요.';
  }

  if (!startTime || !endTime) {
    return '시작 시간과 종료 시간을 선택해주세요.';
  }

  return null;
}
