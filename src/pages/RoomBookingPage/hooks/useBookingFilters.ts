import { useQueryStates, parseAsString, parseAsInteger, parseAsArrayOf, parseAsStringLiteral } from 'nuqs';
import { ALL_EQUIPMENT } from 'constants/equipment';
import { formatDate } from 'utils/format';

export function useBookingFilters() {
  const [filters, setFilters] = useQueryStates({
    date: parseAsString.withDefault(formatDate(new Date())),
    startTime: parseAsString.withDefault(''),
    endTime: parseAsString.withDefault(''),
    attendees: parseAsInteger.withDefault(1),
    equipment: parseAsArrayOf(parseAsStringLiteral(ALL_EQUIPMENT)).withDefault([]),
    floor: parseAsInteger,
  });

  return { filters, setFilters };
}

export type BookingFilters = ReturnType<typeof useBookingFilters>['filters'];
