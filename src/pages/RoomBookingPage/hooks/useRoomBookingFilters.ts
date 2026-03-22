import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { formatDate } from 'features/reservation/lib/date';
import { ALL_EQUIPMENT } from 'features/reservation/lib/equipment';
import { Equipment } from 'features/reservation/types';
import { RoomBookingFilterKey, RoomBookingFilters, RoomBookingFilterUpdater, UpdateRoomBookingFilter } from '../types';

function isEquipment(value: string): value is Equipment {
  return ALL_EQUIPMENT.includes(value as Equipment);
}

function parseFilters(searchParams: URLSearchParams): RoomBookingFilters {
  const equipmentParam = searchParams.get('equipment');
  const floor = searchParams.get('floor');

  return {
    date: searchParams.get('date') || formatDate(new Date()),
    startTime: searchParams.get('startTime') || '',
    endTime: searchParams.get('endTime') || '',
    attendees: Number(searchParams.get('attendees')) || 1,
    equipment: equipmentParam ? equipmentParam.split(',').filter(isEquipment) : [],
    preferredFloor: floor ? Number(floor) : null,
  };
}

function serializeFilters(filters: RoomBookingFilters) {
  const params: Record<string, string> = {};

  if (filters.date) params.date = filters.date;
  if (filters.startTime) params.startTime = filters.startTime;
  if (filters.endTime) params.endTime = filters.endTime;
  if (filters.attendees > 1) params.attendees = String(filters.attendees);
  if (filters.equipment.length > 0) params.equipment = filters.equipment.join(',');
  if (filters.preferredFloor !== null) params.floor = String(filters.preferredFloor);

  return params;
}

function resolveNextFilterValue<K extends RoomBookingFilterKey>(
  currentValue: RoomBookingFilters[K],
  nextValueOrUpdater: RoomBookingFilterUpdater<K>
) {
  if (typeof nextValueOrUpdater === 'function') {
    return (nextValueOrUpdater as (value: RoomBookingFilters[K]) => RoomBookingFilters[K])(currentValue);
  }

  return nextValueOrUpdater;
}

export function useRoomBookingFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const filters = parseFilters(searchParams);
  const searchParamsKey = searchParams.toString();
  const serializedFilters = serializeFilters(filters);
  const normalizedSearchParamsKey = new URLSearchParams(serializedFilters).toString();

  const clearTransientState = () => {
    setSelectedRoomId(null);
    setErrorMessage(null);
  };

  useEffect(() => {
    clearTransientState();
  }, [searchParamsKey]);

  useEffect(() => {
    if (normalizedSearchParamsKey === searchParamsKey) {
      return;
    }

    setSearchParams(serializedFilters, { replace: true });
  }, [normalizedSearchParamsKey, searchParamsKey, serializedFilters, setSearchParams]);

  const updateFilter: UpdateRoomBookingFilter = (key, nextValueOrUpdater) => {
    clearTransientState();
    setSearchParams(
      prev => {
        const prevFilters = parseFilters(prev);
        const nextValue = resolveNextFilterValue(prevFilters[key], nextValueOrUpdater);
        const nextFilters = {
          ...prevFilters,
          [key]: nextValue,
        } as RoomBookingFilters;

        return serializeFilters(nextFilters);
      },
      { replace: true }
    );
  };

  return {
    filters,
    selectedRoomId,
    errorMessage,
    updateFilter,
    selectRoom: (roomId: string) => setSelectedRoomId(roomId),
    clearSelectedRoom: () => setSelectedRoomId(null),
    setSubmissionError: setErrorMessage,
  };
}
