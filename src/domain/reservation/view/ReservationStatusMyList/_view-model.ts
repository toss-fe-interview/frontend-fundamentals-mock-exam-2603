import { Reservation, Room } from '../../model';
import { equipmentUtils } from '../../lib';

export type ReservationStatusMyItemProps = {
  id: string;
  title: string;
  subtitle: string;
  handleCancel: () => void;
};

export type ReservationStatusMyListViewModelParams = {
  rooms: Room[];
  reservations: Reservation[];
  handleCancel: (reservation: Reservation) => void;
};

type ReservationStatusMyListProps = {
  isEmpty: boolean;
  caption: string;
  reservations: ReservationStatusMyItemProps[];
};

export function useReservationStatusMyListViewModel(
  params: ReservationStatusMyListViewModelParams
): ReservationStatusMyListProps {
  const { rooms, reservations, handleCancel } = params;

  const getRoomName = (roomId: string) =>
    rooms.find((r: { id: string; name: string }) => r.id === roomId)?.name ?? roomId;

  return {
    isEmpty: reservations.length === 0,
    caption: `${reservations.length}건`,
    reservations: reservations.map(reservation => ({
      id: reservation.id,
      title: getRoomName(reservation.roomId),
      subtitle: `${reservation.date} ${reservation.start}~${reservation.end} · ${
        reservation.attendees
      }명 · ${reservation.equipment.map(e => equipmentUtils.EQUIPMENT_LABELS[e]).join(', ')}`,
      handleCancel: () => handleCancel(reservation),
    })),
  };
}
