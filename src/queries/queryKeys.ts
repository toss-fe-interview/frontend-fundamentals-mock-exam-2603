export const QUERY_KEYS = {
  rooms: ['rooms'] as const,
  reservations: (date: string) => ['reservations', date] as const,
  myReservations: ['myReservations'] as const,
} as const;
