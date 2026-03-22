import { useMemo } from 'react';
import { RoomBookingAvailabilityInput } from '../types';

export function useRoomBookingAvailability({ rooms, reservations, filters }: RoomBookingAvailabilityInput) {
  const hasTimeInputs = filters.startTime !== '' && filters.endTime !== '';
  let validationError: string | null = null;

  if (hasTimeInputs) {
    if (filters.endTime <= filters.startTime) {
      validationError = '종료 시간은 시작 시간보다 늦어야 합니다.';
    } else if (filters.attendees < 1) {
      validationError = '참석 인원은 1명 이상이어야 합니다.';
    }
  }

  const isFilterComplete = hasTimeInputs && !validationError;
  const floors = useMemo(() => [...new Set(rooms.map(room => room.floor))].sort((a, b) => a - b), [rooms]);

  const reservationsByRoomId = useMemo(() => {
    const reservationsMap = new Map<string, typeof reservations>();

    reservations.forEach(reservation => {
      const roomReservations = reservationsMap.get(reservation.roomId);

      if (roomReservations) {
        roomReservations.push(reservation);
        return;
      }

      reservationsMap.set(reservation.roomId, [reservation]);
    });

    return reservationsMap;
  }, [reservations]);

  const availableRooms = useMemo(() => {
    if (!isFilterComplete) {
      return [];
    }

    return rooms
      .filter(room => {
        if (room.capacity < filters.attendees) return false;
        if (!filters.equipment.every(equipment => room.equipment.includes(equipment))) return false;
        if (filters.preferredFloor !== null && room.floor !== filters.preferredFloor) return false;

        const roomReservations = reservationsByRoomId.get(room.id) ?? [];
        const hasConflict = roomReservations.some(
          reservation => reservation.start < filters.endTime && reservation.end > filters.startTime
        );

        return !hasConflict;
      })
      .sort((a, b) => {
        if (a.floor !== b.floor) return a.floor - b.floor;

        return a.name.localeCompare(b.name);
      });
  }, [
    filters.attendees,
    filters.endTime,
    filters.equipment,
    filters.preferredFloor,
    filters.startTime,
    isFilterComplete,
    reservationsByRoomId,
    rooms,
  ]);

  return {
    floors,
    validationError,
    isFilterComplete,
    availableRooms,
  };
}
