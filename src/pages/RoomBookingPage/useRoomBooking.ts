import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { getRooms, getReservations, createReservation } from 'pages/remotes';

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface FilterValues {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: string[];
  preferredFloor: number | null;
}

export function useRoomBooking() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const filter: FilterValues = {
    date: searchParams.get('date') ?? formatDate(new Date()),
    startTime: searchParams.get('startTime') ?? '',
    endTime: searchParams.get('endTime') ?? '',
    attendees: Number(searchParams.get('attendees')) || 1,
    equipment: searchParams.get('equipment')?.split(',').filter(Boolean) ?? [],
    preferredFloor: searchParams.get('floor') ? Number(searchParams.get('floor')) : null,
  };

  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resetSelection = () => {
    setSelectedRoomId(null);
    setErrorMessage(null);
  };

  const setFilter = (next: Partial<FilterValues>) => {
    setSearchParams(prev => {
      const updated = { ...filter, ...next };
      const entries: Record<string, string | null> = {
        date: updated.date,
        startTime: updated.startTime || null,
        endTime: updated.endTime || null,
        attendees: updated.attendees > 1 ? String(updated.attendees) : null,
        equipment: updated.equipment.length > 0 ? updated.equipment.join(',') : null,
        floor: updated.preferredFloor !== null ? String(updated.preferredFloor) : null,
      };
      Object.entries(entries).forEach(([key, value]) => {
        if (value === null) prev.delete(key);
        else prev.set(key, value);
      });
      return prev;
    }, { replace: true });
    resetSelection();
  };

  const { data: rooms = [] } = useQuery(['rooms'], getRooms);
  const { data: reservations = [] } = useQuery(
    ['reservations', filter.date],
    () => getReservations(filter.date),
    { enabled: !!filter.date }
  );

  const createMutation = useMutation(
    (data: { roomId: string; date: string; start: string; end: string; attendees: number; equipment: string[] }) =>
      createReservation(data),
    {
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries(['reservations', variables.date]);
        queryClient.invalidateQueries(['myReservations']);
      },
    }
  );

  let validationError: string | null = null;
  const hasTimeInputs = filter.startTime !== '' && filter.endTime !== '';
  if (hasTimeInputs) {
    if (filter.endTime <= filter.startTime) validationError = '종료 시간은 시작 시간보다 늦어야 합니다.';
    else if (filter.attendees < 1) validationError = '참석 인원은 1명 이상이어야 합니다.';
  }
  const isFilterComplete = hasTimeInputs && !validationError;

  const floors = [...new Set(rooms.map(r => r.floor))].sort((a, b) => a - b);

  const availableRooms = isFilterComplete
    ? rooms
        .filter(room => {
          if (room.capacity < filter.attendees) return false;
          if (!filter.equipment.every(eq => room.equipment.includes(eq))) return false;
          if (filter.preferredFloor !== null && room.floor !== filter.preferredFloor) return false;
          const hasConflict = reservations.some(
            r => r.roomId === room.id && r.date === filter.date && r.start < filter.endTime && r.end > filter.startTime
          );
          return !hasConflict;
        })
        .sort((a, b) => a.floor !== b.floor ? a.floor - b.floor : a.name.localeCompare(b.name))
    : [];

  const handleBook = async () => {
    if (!selectedRoomId) {
      setErrorMessage('회의실을 선택해주세요.');
      return;
    }
    if (!filter.startTime || !filter.endTime) {
      setErrorMessage('시작 시간과 종료 시간을 선택해주세요.');
      return;
    }

    try {
      const result = await createMutation.mutateAsync({
        roomId: selectedRoomId,
        date: filter.date,
        start: filter.startTime,
        end: filter.endTime,
        attendees: filter.attendees,
        equipment: filter.equipment,
      });

      if ('ok' in result && result.ok) {
        navigate('/', { state: { message: '예약이 완료되었습니다!' } });
        return;
      }

      const errResult = result as { message?: string };
      setErrorMessage(errResult.message ?? '예약에 실패했습니다.');
      setSelectedRoomId(null);
    } catch (err: unknown) {
      let serverMessage = '예약에 실패했습니다.';
      if (axios.isAxiosError(err)) {
        const data = err.response?.data as { message?: string } | undefined;
        serverMessage = data?.message ?? serverMessage;
      }
      setErrorMessage(serverMessage);
      setSelectedRoomId(null);
    }
  };

  return {
    filter, setFilter,
    floors, validationError, isFilterComplete,
    availableRooms,
    selectedRoomId, setSelectedRoomId,
    errorMessage,
    isBooking: createMutation.isLoading,
    handleBook,
  };
}
