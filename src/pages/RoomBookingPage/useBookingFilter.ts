import { useUrlFilter } from 'hooks/useUrlFilter';
import type { Equipment } from '_tosslib/server/types';

type BookingFilterState = {
  date: string;
  startTime: string;
  endTime: string;
  attendees: string;
  preferredFloor: string;
  equipment: Equipment[];
};

const BOOKING_FILTER_CONFIG = {
  searchFilterKeys: ['date', 'startTime', 'endTime', 'attendees', 'preferredFloor'] as const,
  selectFilterKeys: ['equipment'] as const,
  initialFilterState: {
    date: '', // DateParamGuard가 URL에 date를 보장. 이 fallback은 도달하지 않는다.
    startTime: '',
    endTime: '',
    attendees: '1',
    preferredFloor: '',
    equipment: [] as Equipment[],
  },
} satisfies { searchFilterKeys: readonly (keyof BookingFilterState)[]; selectFilterKeys: readonly (keyof BookingFilterState)[]; initialFilterState: BookingFilterState };

export function useBookingFilter() {
  return useUrlFilter<BookingFilterState>(BOOKING_FILTER_CONFIG);
}
