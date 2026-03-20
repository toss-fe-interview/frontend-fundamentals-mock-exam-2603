import { Room } from '../../model';

// TODO: 더 적합한 곳 고민해보기, 우선 view 책임이라 생각되어 이곳에 정의
const EQUIPMENT_LABELS: Record<string, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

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
};

export function useRoomBookingListViewModel(params: RoomBookingListViewModelParams): RoomBookingListProps {
  const { rooms, selectedRoomId, onSelect } = params;
  return {
    caption: `${rooms.length}개`,
    rooms: rooms.map(room => ({
      id: room.id,
      title: room.name,
      subtitle: `${room.floor}층 · ${room.capacity}명 · ${room.equipment.map(e => EQUIPMENT_LABELS[e]).join(', ')}`,
      isSelected: selectedRoomId === room.id,
      handleSelect: () => onSelect(room.id),
    })),
  };
}
