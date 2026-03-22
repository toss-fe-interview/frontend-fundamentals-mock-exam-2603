import { useQueryState, parseAsIntegerWithDefault } from './use-query-state';

export function useBookingAttendees() {
  return useQueryState('attendees', parseAsIntegerWithDefault(1));
}
