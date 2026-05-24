export const queryKeys = {
  rooms: () => ['rooms'] as const,
  reservations: {
    byDate: (date: string) => ['reservations', date] as const,
    all: () => ['reservations'] as const,
    my: () => ['myReservations'] as const,
  },
};
