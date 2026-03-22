import { useQueryState, parseAsInteger } from './use-query-state';

export function useBookingFloor() {
  return useQueryState('floor', parseAsInteger);
}
