import { useState, type ReactNode } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getRooms, getMyReservations, cancelReservation } from 'pages/remotes';

interface Reservation {
  id: string;
  roomId: string;
  date: string;
  start: string;
  end: string;
  attendees: number;
  equipment: string[];
}

interface MyReservationsChildrenProps {
  myReservations: Reservation[];
  getRoomName: (roomId: string) => string;
  handleCancel: (id: string) => void;
  cancelMessage: { type: 'success' | 'error'; text: string } | null;
}

interface MyReservationsProps {
  children: (props: MyReservationsChildrenProps) => ReactNode;
}

export function MyReservations({ children }: MyReservationsProps) {
  const queryClient = useQueryClient();
  const { data: rooms = [] } = useQuery(['rooms'], getRooms);
  const { data: myReservations = [] } = useQuery(['myReservations'], getMyReservations);

  const [cancelMessage, setCancelMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const cancelMutation = useMutation((id: string) => cancelReservation(id), {
    onSuccess: () => {
      queryClient.invalidateQueries(['reservations']);
      queryClient.invalidateQueries(['myReservations']);
    },
  });

  const handleCancel = async (id: string) => {
    try {
      await cancelMutation.mutateAsync(id);
      setCancelMessage({ type: 'success', text: '예약이 취소되었습니다.' });
    } catch {
      setCancelMessage({ type: 'error', text: '취소에 실패했습니다.' });
    }
  };

  const getRoomName = (roomId: string) =>
    rooms.find((r: { id: string; name: string }) => r.id === roomId)?.name ?? roomId;

  return <>{children({ myReservations, getRoomName, handleCancel, cancelMessage })}</>;
}
