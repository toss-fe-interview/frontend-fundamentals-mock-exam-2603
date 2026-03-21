import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getReservations, getRooms, Reservation, Room } from 'pages/remotes';
import { CreateReservationForm } from 'pages/RoomBookingPage/hooks/use-reservation-filters';

type UseAvailableRoomsParams = {
  form: CreateReservationForm;
  preferredFloor: number | null;
  isFilterComplete: boolean;
};

export const useAvailableRooms = ({ form, preferredFloor, isFilterComplete }: UseAvailableRoomsParams) => {
  const { data: rooms = [] } = useQuery(['rooms'], getRooms);
  const { data: reservations = [] } = useQuery(['reservations', form.date], () => getReservations(form.date), {
    enabled: !!form.date,
  });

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
  }, [isFilterComplete, rooms, reservations, form.attendees, form.equipment, form.date, form.end, form.start, preferredFloor]);

  return {
    floors,
    availableRooms,
  };
};
