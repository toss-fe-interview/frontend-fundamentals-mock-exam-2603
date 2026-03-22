export const reservationKeys = {
  all: ['reservations'] as const,
  lists: () => [...reservationKeys.all, 'list'] as const,
  list: (date: string) => [...reservationKeys.lists(), date] as const,
  my: () => [...reservationKeys.all, 'my'] as const,
};
