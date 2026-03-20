import { FormEvent, useEffect, useMemo, useReducer, useState } from 'react';
import { CreateReservationRequest } from 'pages/remotes';
import { useSearchParams } from 'react-router-dom';

export type CreateReservationForm = Omit<CreateReservationRequest, 'roomId'>;
const initialState: CreateReservationForm = {
  date: '',
  start: '',
  end: '',
  attendees: 1,
  equipment: [],
};
const reducer = (state: CreateReservationForm, action: Partial<CreateReservationForm>) => {
  return { ...state, ...action };
};

export const useReservationForm = () => {
  const [form, onChangeProperties] = useReducer(reducer, initialState);
  const [searchParams, setSearchParams] = useSearchParams();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [preferredFloor, setPreferredFloor] = useState<number | null>(
    searchParams.get('floor') ? Number(searchParams.get('floor')) : null
  );
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  const hasTimeInputs = useMemo(() => form.start !== '' && form.end !== '', [form.start, form.end]);
  const validMessage = useMemo(() => {
    if (hasTimeInputs) {
      if (form.start <= form.end) {
        return '종료 시간은 시작 시간보다 늦어야 합니다.';
      } else if (form.attendees < 1) {
        return '참석 인원은 1명 이상이어야 합니다.';
      }
    }
    return '';
  }, [form]);
  const isFilterComplete = useMemo(() => hasTimeInputs && !validMessage, []);


  useEffect(() => {
    onChangeProperties({
      date: searchParams.get('date') ?? '',
      start: searchParams.get('start') ?? '',
      end: searchParams.get('end') ?? '',
      attendees: Number(searchParams.get('attendees')) ?? 1,
      equipment: searchParams.get('equipment') ? searchParams.get('equipment')!.split(',').filter(Boolean) : [],
    });

    setPreferredFloor(searchParams.get('floor') ? Number(searchParams.get('floor')) : null);
  }, []);

  useEffect(() => {
    const params: Record<string, string> = {};
    if (form.date) params.date = form.date;
    if (form.start) params.startTime = form.start;
    if (form.end) params.endTime = form.end;
    if (form.attendees > 1) params.attendees = String(form.attendees);
    if (form.equipment.length > 0) params.equipment = form.equipment.join(',');
    if (preferredFloor) params.floor = preferredFloor.toString();
    setSearchParams(params, { replace: true });
  }, [form, preferredFloor]);

  const validate = () => {
    return true;
  };

  const handleFilterChange = () => {
    setErrorMessage('');
    setSelectedRoomId('');
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      return;
    }
  };

  return {
    form,
    onChangeProperties,
    handleFilterChange,
    preferredFloor,
    setPreferredFloor,
    errorMessage,
    validate,
    onSubmit,
    selectedRoomId,
    setSelectedRoomId,
    validMessage,
    isFilterComplete,
  };
};
