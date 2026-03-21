import { Room } from './room';
import { Equipment } from './equipment';
import { useMutation, useQuery } from '@tanstack/react-query';
import { reservationApi } from '../api';
import { queryClient } from '@/remotes/query-client';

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
  const { data: reservations = [] } = useQuery(['reservations', date], () => reservationApi.getReservations(date), {
    enabled: !!date,
  });

  return { reservations };
};

// TODO: my keyword 모두 제거 후 'auth' 로 변경
export const useReservationAuthRepository = () => {
  const { data: myReservationList = [] } = useQuery(['myReservations'], reservationApi.getMyReservations);

  const { mutateAsync: cancelReservation } = useMutation((id: string) => reservationApi.cancelReservation(id), {
    onSuccess: () => {
      // queryClient.invalidateQueries(['reservations', date]); // TODO: invalidate date param으로 받기
      queryClient.invalidateQueries(['myReservations']);
    },
  });

  return { myReservationList, cancelReservation };
};
