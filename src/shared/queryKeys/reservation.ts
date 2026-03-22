export const reservationQueryKeys = {
  myReservations: ['myReservations'] as const,
  reservations: ['reservations'] as const,
  reservationsByDate: (date: string) => ['reservations', date] as const,
  rooms: ['rooms'] as const,
};
