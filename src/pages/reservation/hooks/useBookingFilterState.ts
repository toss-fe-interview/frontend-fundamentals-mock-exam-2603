import { useSearchParams } from 'react-router-dom';

import { BookingFilter } from 'pages/reservation/types';
import {
  buildBookingSearchParams,
  parseBookingSearchParams,
} from 'pages/reservation/utils';

interface BookingFilterState {
  filter: BookingFilter;
  patchFilter: (patch: Partial<BookingFilter>) => void;
  replaceFilter: (nextFilter: BookingFilter) => void;
}

export function useBookingFilterState(): BookingFilterState {
  const [searchParams, setSearchParams] = useSearchParams();
  const filter = parseBookingSearchParams(searchParams);

  const replaceFilter = (nextFilter: BookingFilter) => {
    const nextSearchParams = buildBookingSearchParams(nextFilter);

    if (nextSearchParams.toString() === searchParams.toString()) {
      return;
    }

    setSearchParams(nextSearchParams, { replace: true });
  };

  const patchFilter = (patch: Partial<BookingFilter>) => {
    replaceFilter({ ...filter, ...patch });
  };

  return {
    filter,
    patchFilter,
    replaceFilter,
  };
}
