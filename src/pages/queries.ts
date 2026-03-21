import { createQueryKeys, mergeQueryKeys } from '@lukemorales/query-key-factory';

const rooms = createQueryKeys('rooms', {
  all: null,
});

const reservations = createQueryKeys('reservations', {
  byDate: (date: string) => [date],
});

const myReservations = createQueryKeys('myReservations', {
  all: null,
});

export const queryKeys = mergeQueryKeys(rooms, reservations, myReservations);
