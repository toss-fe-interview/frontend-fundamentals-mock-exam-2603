import { useQueryState, parseAsString } from './use-query-state';

export function useSelectedRoomId() {
  return useQueryState('selectedRoomId', parseAsString);
}
