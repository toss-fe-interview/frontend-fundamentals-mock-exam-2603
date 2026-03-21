import { useSearchParams } from 'react-router-dom';
import qs from 'qs';
import { filterSchema, type FilterParams } from './filterSchema';

export function useFilterParams() {
  const [searchParams] = useSearchParams();
  const parsed = qs.parse(searchParams.toString(), { comma: true });
  const params = filterSchema.parse(parsed);

  const hasTimeInputs = params.startTime !== '' && params.endTime !== '';
  const hasTimeError = hasTimeInputs && (params.endTime <= params.startTime || params.attendees < 1);
  const isFilterComplete = hasTimeInputs && !hasTimeError;

  return { ...params, hasTimeInputs, hasTimeError, isFilterComplete } as FilterParams & {
    hasTimeInputs: boolean;
    hasTimeError: boolean;
    isFilterComplete: boolean;
  };
}
