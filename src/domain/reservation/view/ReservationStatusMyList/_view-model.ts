import { Reservation, Room } from 'domain/reservation/model';

// TODO: 중복 해결
const EQUIPMENT_LABELS: Record<string, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

export type ReservationStatusMyItemProps = {
  id: string;
  title: string;
  subtitle: string;
  handleCancel: () => void;
};

export type ReservationStatusMyListViewModelParams = {
  rooms: Room[];
  reservations: Reservation[];
  handleCancel: (id: string) => void;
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
      }명 · ${reservation.equipment.map(e => EQUIPMENT_LABELS[e]).join(', ')}`,
      handleCancel: () => handleCancel(reservation.id),
    })),
  };
}
