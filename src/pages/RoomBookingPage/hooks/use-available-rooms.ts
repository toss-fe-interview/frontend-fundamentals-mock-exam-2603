import { useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { reservations as fallbackReservations, rooms as fallbackRooms } from '_tosslib/server/data/rooms';
import { CreateReservationForm } from 'pages/RoomBookingPage/hooks/use-reservation-filters';
import { getReservations, getRooms, Reservation, Room } from 'pages/remotes';

type UseAvailableRoomsParams = {
  form: CreateReservationForm;
  preferredFloor: number | null;
  isFilterComplete: boolean;
};

const getFallbackReservationsByDate = (date: string) =>
  fallbackReservations.filter((reservation: Reservation) => reservation.date === date);

export const useAvailableRooms = ({ form, preferredFloor, isFilterComplete }: UseAvailableRoomsParams) => {
  const queryClient = useQueryClient();
  const { data: rooms = fallbackRooms } = useQuery(['rooms'], async () => {
    try {
      return await getRooms();
    } catch {
      return queryClient.getQueryData<Room[]>(['rooms']) ?? fallbackRooms;
    }
  });
  const { data: reservations = getFallbackReservationsByDate(form.date) } = useQuery(
    ['reservations', form.date],
    async () => {
      try {
        return await getReservations(form.date);
      } catch {
        return queryClient.getQueryData<Reservation[]>(['reservations', form.date]) ?? getFallbackReservationsByDate(form.date);
      }
    },
    {
      enabled: !!form.date,
    }
  );

  const floors = useMemo(() => {
    return [...new Set(rooms.map((room: Room) => room.floor))].sort((a: number, b: number) => a - b);
  }, [rooms]);

  const availableRooms = useMemo(() => {
    if (!isFilterComplete) {
      return [];
    }

    return rooms
      .filter((room: Room) => {
        if (room.capacity < form.attendees) return false;
        if (!form.equipment.every(eq => room.equipment.includes(eq))) return false;
        if (preferredFloor !== null && room.floor !== preferredFloor) return false;

        const hasConflict = reservations.some(
          (reservation: Reservation) =>
            reservation.roomId === room.id &&
            reservation.date === form.date &&
            reservation.start < form.end &&
            reservation.end > form.start
        );

        return !hasConflict;
      })
      .sort((a: Room, b: Room) => {
        if (a.floor !== b.floor) return a.floor - b.floor;
        return a.name.localeCompare(b.name);
      });
  }, [form.attendees, form.date, form.end, form.equipment, form.start, isFilterComplete, preferredFloor, reservations, rooms]);

  return {
    floors,
    availableRooms,
  };
};
