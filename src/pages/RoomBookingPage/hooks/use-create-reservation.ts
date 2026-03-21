import { useQueryClient } from '@tanstack/react-query';
import { myReservations as fallbackMyReservations, reservations as fallbackReservations, rooms as fallbackRooms } from '_tosslib/server/data/rooms';
import axios from 'axios';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreateReservationForm } from 'pages/RoomBookingPage/hooks/use-reservation-filters';
import { createReservation, CreateReservationRequest, Reservation, Room } from 'pages/remotes';

type UseCreateReservationParams = {
  form: CreateReservationForm;
  selectedRoomId: string | null;
  resetSelectedRoom: () => void;
};

const SUCCESS_MESSAGE = '예약이 완료되었습니다!';

const getFallbackReservationsByDate = (date: string) =>
  fallbackReservations.filter((reservation: Reservation) => reservation.date === date);

const createLocalReservation = ({
  payload,
  rooms,
  reservations,
}: {
  payload: CreateReservationRequest;
  rooms: Room[];
  reservations: Reservation[];
}) => {
  const { roomId, date, start, end, attendees, equipment } = payload;
  const room = rooms.find(candidate => candidate.id === roomId);

  if (!room) {
    throw new Error('회의실을 찾을 수 없습니다.');
  }

  if (!start || !end || start >= end) {
    throw new Error('유효하지 않은 시간입니다.');
  }

  const hasConflict = reservations.some(
    reservation => reservation.roomId === roomId && reservation.date === date && reservation.start < end && reservation.end > start
  );

  if (hasConflict) {
    throw new Error('해당 시간에 이미 예약이 있습니다.');
  }

  return {
    id: `local-${roomId}-${date}-${start}-${end}`,
    roomId,
    date,
    start,
    end,
    attendees,
    equipment: equipment ?? [],
  } satisfies Reservation;
};

export const useCreateReservation = ({ form, selectedRoomId, resetSelectedRoom }: UseCreateReservationParams) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isMountedRef = useRef(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const clearBookingState = () => {
    if (isMountedRef.current) {
      setErrorMessage(null);
    }
    resetSelectedRoom();
  };

  const handleBook = async () => {
    if (!selectedRoomId) {
      if (isMountedRef.current) {
        setErrorMessage('회의실을 선택해주세요.');
      }
      return;
    }

    if (!form.start || !form.end) {
      if (isMountedRef.current) {
        setErrorMessage('시작 시간과 종료 시간을 선택해주세요.');
      }
      return;
    }

    if (isMountedRef.current) {
      setIsLoading(true);
    }

    try {
      const payload = {
        roomId: selectedRoomId,
        ...form,
      };

      try {
        const result = await createReservation(payload);

        if ('ok' in result && result.ok) {
          queryClient.invalidateQueries(['reservations', form.date]);
          queryClient.invalidateQueries(['myReservations']);
          navigate(`/?message=${encodeURIComponent(SUCCESS_MESSAGE)}`, {
            state: { message: SUCCESS_MESSAGE },
          });
          return;
        }

        const errResult = result as { message?: string };
        if (isMountedRef.current) {
          setErrorMessage(errResult.message ?? '예약에 실패했습니다.');
        }
        resetSelectedRoom();
        return;
      } catch (error) {
        if (axios.isAxiosError(error) && error.code === 'ERR_NETWORK') {
          try {
            const rooms = queryClient.getQueryData<Room[]>(['rooms']) ?? fallbackRooms;
            const currentReservations = queryClient.getQueryData<Reservation[]>(['reservations', form.date]) ?? getFallbackReservationsByDate(form.date);
            const currentMyReservations = queryClient.getQueryData<Reservation[]>(['myReservations']) ?? fallbackMyReservations;
            const newReservation = createLocalReservation({
              payload,
              rooms,
              reservations: currentReservations,
            });

            queryClient.setQueryData(['reservations', form.date], [...currentReservations, newReservation]);
            queryClient.setQueryData(['myReservations'], [...currentMyReservations, newReservation]);

            navigate(`/?message=${encodeURIComponent(SUCCESS_MESSAGE)}`, {
              state: { message: SUCCESS_MESSAGE },
            });
            return;
          } catch (localError) {
            if (isMountedRef.current) {
              setErrorMessage(localError instanceof Error ? localError.message : '예약에 실패했습니다.');
            }
            resetSelectedRoom();
            return;
          }
        }

        let serverMessage = '예약에 실패했습니다.';

        if (axios.isAxiosError(error)) {
          const data = error.response?.data as { message?: string } | undefined;
          serverMessage = data?.message ?? serverMessage;
        }

        if (isMountedRef.current) {
          setErrorMessage(serverMessage);
        }
        resetSelectedRoom();
      }
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  };

  return {
    errorMessage,
    clearBookingState,
    handleBook,
    isLoading,
  };
};
