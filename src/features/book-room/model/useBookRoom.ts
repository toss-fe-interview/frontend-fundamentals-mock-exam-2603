import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Equipment } from 'shared/constants/reservation';
import { getRooms, getReservations, createReservation } from 'pages/remotes';
import { filterAvailableRooms } from 'entities/room';
import { useFilterState } from './useFilterState';

export function useBookRoom() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const filter = useFilterState();

  const { data: rooms = [] } = useQuery(['rooms'], getRooms);
  const { data: reservations = [] } = useQuery(['reservations', filter.date], () => getReservations(filter.date), {
    enabled: !!filter.date,
  });

  const createMutation = useMutation(
    (data: { roomId: string; date: string; start: string; end: string; attendees: number; equipment: Equipment[] }) =>
      createReservation(data),
    {
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries(['reservations', variables.date]);
        queryClient.invalidateQueries(['myReservations']);
      },
    }
  );

  const floors = [...new Set(rooms.map(r => r.floor))].sort((a, b) => a - b);

  const availableRooms = filter.isFilterComplete
    ? filterAvailableRooms(rooms, reservations, {
        date: filter.date,
        startTime: filter.startTime,
        endTime: filter.endTime,
        attendees: filter.attendees,
        equipment: filter.equipment,
        preferredFloor: filter.preferredFloor,
      })
    : [];

  const handleBook = async () => {
    if (!filter.selectedRoomId) {
      filter.setErrorMessage('회의실을 선택해주세요.');
      return;
    }
    if (!filter.startTime || !filter.endTime) {
      filter.setErrorMessage('시작 시간과 종료 시간을 선택해주세요.');
      return;
    }

    try {
      const result = await createMutation.mutateAsync({
        roomId: filter.selectedRoomId,
        date: filter.date,
        start: filter.startTime,
        end: filter.endTime,
        attendees: filter.attendees,
        equipment: filter.equipment,
      });

      if ('ok' in result && result.ok) {
        navigate('/', { state: { message: '예약이 완료되었습니다!' } });
        return;
      }

      const errResult = result as { message?: string };
      filter.setErrorMessage(errResult.message ?? '예약에 실패했습니다.');
      filter.setSelectedRoomId(null);
    } catch (err: unknown) {
      let serverMessage = '예약에 실패했습니다.';
      if (axios.isAxiosError(err)) {
        const data = err.response?.data as { message?: string } | undefined;
        serverMessage = data?.message ?? serverMessage;
      }
      filter.setErrorMessage(serverMessage);
      filter.setSelectedRoomId(null);
    }
  };

  return {
    ...filter,
    floors,
    availableRooms,
    isLoading: createMutation.isLoading,
    handleBook,
  };
}
