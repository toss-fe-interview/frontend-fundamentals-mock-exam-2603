import { Room } from '../../model';
import { equipmentUtils } from '../../lib';

export type RoomBookingItemProps = {
  id: string;
  title: string;
  subtitle: string;
  isSelected: boolean;
  handleSelect: () => void;
};

export type RoomBookingListViewModelParams = {
  rooms: Room[];
  selectedRoomId: string | null;
  onSelect: (roomId: string) => void;
};

type RoomBookingListProps = {
  caption: string;
  rooms: RoomBookingItemProps[];
  isEmpty: boolean;
};

export function useRoomBookingListViewModel(params: RoomBookingListViewModelParams): RoomBookingListProps {
  const { rooms, selectedRoomId, onSelect } = params;

  return {
    caption: `${rooms.length}개`,
    rooms: rooms.map(room => ({
      id: room.id,
      title: room.name,
      subtitle: `${room.floor}층 · ${room.capacity}명 · ${room.equipment
        .map(e => equipmentUtils.EQUIPMENT_LABELS[e])
        .join(', ')}`,
      isSelected: selectedRoomId === room.id,
      handleSelect: () => onSelect(room.id),
    })),
    isEmpty: rooms.length === 0,
  };
}
