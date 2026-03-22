import { css } from '@emotion/react';
import { Spacing, Button } from '_tosslib/components';
import { AvailableRoomList } from '@/components/RoomReservationPage/AvailableRoomList';

type RoomItem = {
  id: string;
  name: string;
  floor: number;
  capacity: number;
  equipment: string[];
};

type Props = {
  rooms: RoomItem[];
  selectedRoomId: string | null;
  onSelectRoom: (roomId: string) => void;
  equipmentLabels: Record<string, string>;
  onConfirm: () => void;
  isSubmitting: boolean;
};

export function ReservationAvailableRoomsSection({
  rooms,
  selectedRoomId,
  onSelectRoom,
  equipmentLabels,
  onConfirm,
  isSubmitting,
}: Props) {
  return (
    <div
      css={css`
        padding: 0 24px;
      `}
    >
      <AvailableRoomList
        rooms={rooms}
        selectedRoomId={selectedRoomId}
        onSelectRoom={onSelectRoom}
        equipmentLabels={equipmentLabels}
      />

      <Spacing size={16} />
      <Button display="full" onClick={onConfirm} disabled={isSubmitting}>
        {isSubmitting ? '예약 중...' : '확정'}
      </Button>
    </div>
  );
}
