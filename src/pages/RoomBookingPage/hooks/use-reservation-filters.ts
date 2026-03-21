import { useEffect, useMemo, useReducer, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { formatDate } from '_tosslib/utils/date-utils';
import { CreateReservationRequest } from 'pages/remotes';

export type CreateReservationForm = Omit<CreateReservationRequest, 'roomId'>;

type FilterState = {
  form: CreateReservationForm;
  preferredFloor: number | null;
};

const reducer = (state: CreateReservationForm, action: Partial<CreateReservationForm>) => {
  return { ...state, ...action };
};

const parseAttendees = (value: string | null) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
};

const parseFilterState = (searchParams: URLSearchParams): FilterState => {
  return {
    form: {
      date: searchParams.get('date') ?? formatDate(new Date()),
      start: searchParams.get('startTime') ?? searchParams.get('start') ?? '',
      end: searchParams.get('endTime') ?? searchParams.get('end') ?? '',
      attendees: parseAttendees(searchParams.get('attendees')),
      equipment: searchParams.get('equipment') ? searchParams.get('equipment')!.split(',').filter(Boolean) : [],
    },
    preferredFloor: searchParams.get('floor') ? Number(searchParams.get('floor')) : null,
  };
};

export const useReservationFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initial = parseFilterState(searchParams);

  const [form, onChangeProperties] = useReducer(reducer, initial.form);
  const [preferredFloor, setPreferredFloor] = useState<number | null>(initial.preferredFloor);

  const hasTimeInputs = useMemo(() => form.start !== '' && form.end !== '', [form.start, form.end]);
  const validMessage = useMemo(() => {
    if (hasTimeInputs) {
      if (form.start >= form.end) {
        return '종료 시간은 시작 시간보다 늦어야 합니다.';
      }

      if (form.attendees < 1) {
        return '참석 인원은 1명 이상이어야 합니다.';
      }
    }

    return '';
  }, [hasTimeInputs, form.start, form.end, form.attendees]);

  const isFilterComplete = useMemo(() => hasTimeInputs && !validMessage, [hasTimeInputs, validMessage]);

  useEffect(() => {
    const params: Record<string, string> = {};

    if (form.date) params.date = form.date;
    if (form.start) params.startTime = form.start;
    if (form.end) params.endTime = form.end;
    if (form.attendees > 1) params.attendees = String(form.attendees);
    if (form.equipment.length > 0) params.equipment = form.equipment.join(',');
    if (preferredFloor) params.floor = String(preferredFloor);

    setSearchParams(params, { replace: true });
  }, [form, preferredFloor, setSearchParams]);

  return {
    form,
    onChangeProperties,
    preferredFloor,
    setPreferredFloor,
    validMessage,
    isFilterComplete,
  };
};
