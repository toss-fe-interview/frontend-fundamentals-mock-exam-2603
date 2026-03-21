import { queryClient } from '@/remotes/query-client';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Room } from './room';
import { type Equipment, dtoServerEquipmentToModel } from './equipment';
import { type ReservationResponse, reservationApi } from '../api';

export type Reservation = {
  id: string;
  roomId: Room['id'];
  date: string;
  start: string;
  end: string;
  attendees: number;
  equipment: Equipment[];
};

export const useReservationRepository = ({ date }: { date: string }) => {
  const { data: reservations = [] } = useQuery(['reservations', date], {
    enabled: !!date,
    queryFn: () => reservationApi.getReservations(date),
    select: data => data.map(dtoServerReservationToModel),
  });

  return { reservations };
};

// TODO: my keyword 모두 제거 후 'auth' 로 변경
export const useReservationAuthRepository = () => {
  const { data: myReservationList = [] } = useQuery(['myReservations'], {
    queryFn: reservationApi.getMyReservations,
    select: data => data.map(dtoServerReservationToModel),
  });

  const { mutateAsync: cancelReservation } = useMutation(
    (reservation: Reservation) => reservationApi.cancelReservation(reservation.id),
    {
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries(['reservations', variables.date]);
        queryClient.invalidateQueries(['myReservations']);
      },
    }
  );

  const { mutateAsync: createReservation, isLoading } = useMutation(
    (data: { roomId: string; date: string; start: string; end: string; attendees: number; equipment: string[] }) => {
      // client > server request 직전 한번 더 검증
      if (!data.roomId) throw new Error('회의실을 선택해주세요.');
      if (!data.start || !data.end) throw new Error('시작 시간과 종료 시간을 선택해주세요.');

      return reservationApi.createReservation(data);
    },
    {
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries(['reservations', variables.date]);
        queryClient.invalidateQueries(['myReservations']);
      },
    }
  );

  return { isLoading, myReservationList, createReservation, cancelReservation };
};

const dtoServerReservationToModel = (data: ReservationResponse): Reservation => {
  return {
    id: data.id,
    roomId: data.roomId,
    date: data.date,
    start: data.start,
    end: data.end,
    attendees: data.attendees,
    equipment: data.equipment.map(eq => dtoServerEquipmentToModel(eq)),
  };
};
