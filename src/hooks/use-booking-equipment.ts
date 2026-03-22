import { useQueryState, parseAsCommaSeparatedList } from './use-query-state';

export function useBookingEquipment() {
  return useQueryState('equipment', parseAsCommaSeparatedList);
}
