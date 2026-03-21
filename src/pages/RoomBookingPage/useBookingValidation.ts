import { useBookingFilter } from './useBookingFilter';

type ValidationRule = {
  check: (filter: { startTime: string; endTime: string; attendees: string }) => boolean;
  message: string;
};

const VALIDATION_RULES: ValidationRule[] = [
  {
    check: ({ startTime, endTime }) => endTime <= startTime,
    message: '종료 시간은 시작 시간보다 늦어야 합니다.',
  },
  {
    check: ({ attendees }) => Number(attendees) < 1,
    message: '참석 인원은 1명 이상이어야 합니다.',
  },
];

export function useBookingValidation() {
  const { filterOption } = useBookingFilter();
  const { startTime, endTime, attendees } = filterOption;

  const hasTimeInputs = startTime !== '' && endTime !== '';
  const error = hasTimeInputs
    ? VALIDATION_RULES.find(rule => rule.check({ startTime, endTime, attendees }))?.message ?? null
    : null;
  const isFilterComplete = hasTimeInputs && error === null;

  return { error, isFilterComplete };
}
