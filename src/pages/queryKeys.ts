export const roomKeys = {
  all: ['rooms'] as const,
};

export const reservationKeys = {
  all: ['reservations'] as const,
  list: (date: string) => ['reservations', date] as const,
  my: ['myReservations'] as const,
};
