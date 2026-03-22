export const reservationKeys = {
  rooms: () => ['rooms'] as const,
  reservations: (date: string) => ['reservations', date] as const,
  myReservations: () => ['myReservations'] as const,
};
