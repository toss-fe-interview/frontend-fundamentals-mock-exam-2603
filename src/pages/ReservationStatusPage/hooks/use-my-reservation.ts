import { useQuery, useQueryClient } from '@tanstack/react-query';
import { myReservations as fallbackMyReservations, reservations as fallbackReservations, rooms as fallbackRooms } from '_tosslib/server/data/rooms';
import axios from 'axios';
import { useEffect, useRef, useState } from 'react';
import { cancelReservation, getMyReservations, getRooms, Reservation, Room } from 'pages/remotes';

const getFallbackReservationsByDate = (date: string) =>
  fallbackReservations.filter((reservation: Reservation) => reservation.date === date);

export const useMyReservation = () => {
  const queryClient = useQueryClient();
  const isMountedRef = useRef(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      queryClient.cancelQueries(['myReservations']);
      queryClient.cancelQueries(['rooms']);
    };
  }, [queryClient]);

  const { data: myReservationList = fallbackMyReservations } = useQuery(['myReservations'], async () => {
    try {
      return await getMyReservations();
    } catch {
      return queryClient.getQueryData<Reservation[]>(['myReservations']) ?? fallbackMyReservations;
    }
  });
  const { data: rooms = fallbackRooms } = useQuery(['rooms'], async () => {
    try {
      return await getRooms();
    } catch {
      return queryClient.getQueryData<Room[]>(['rooms']) ?? fallbackRooms;
    }
  });

  const handleCancel = async (id: string) => {
    try {
      try {
        await cancelReservation(id);
        queryClient.invalidateQueries(['reservations']);
        queryClient.invalidateQueries(['myReservations']);
        if (isMountedRef.current) {
          setMessage({ type: 'success', text: '예약이 취소되었습니다.' });
        }
        return;
      } catch (error) {
        if (!(axios.isAxiosError(error) && error.code === 'ERR_NETWORK')) {
          throw error;
        }
      }

      const targetReservation = myReservationList.find(reservation => reservation.id === id);
      const nextMyReservations = myReservationList.filter(reservation => reservation.id !== id);

      queryClient.setQueryData(['myReservations'], nextMyReservations);

      if (targetReservation) {
        const currentReservations =
          queryClient.getQueryData<Reservation[]>(['reservations', targetReservation.date]) ??
          getFallbackReservationsByDate(targetReservation.date);

        queryClient.setQueryData(
          ['reservations', targetReservation.date],
          currentReservations.filter(reservation => reservation.id !== id)
        );
      }

      if (isMountedRef.current) {
        setMessage({ type: 'success', text: '예약이 취소되었습니다.' });
      }
    } catch {
      if (isMountedRef.current) {
        setMessage({ type: 'error', text: '취소에 실패했습니다.' });
      }
    }
  };

  const getRoomName = (roomId: string) =>
    rooms.find((room: Room) => room.id === roomId)?.name ?? roomId;

  return { myReservationList, message, handleCancel, rooms, getRoomName };
};
