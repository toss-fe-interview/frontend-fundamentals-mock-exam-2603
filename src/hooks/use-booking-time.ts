import { useQueryState, parseAsStringWithDefault } from './use-query-state';

export function useBookingStartTime() {
  return useQueryState('startTime', parseAsStringWithDefault(''));
}

export function useBookingEndTime() {
  return useQueryState('endTime', parseAsStringWithDefault(''));
}
