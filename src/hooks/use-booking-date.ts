import { useQueryState, parseAsStringWithDefault } from './use-query-state';
import { formatDateToYYYYMMDD } from 'utils/format';

export function useBookingDate() {
  return useQueryState('date', parseAsStringWithDefault(formatDateToYYYYMMDD(new Date())));
}
