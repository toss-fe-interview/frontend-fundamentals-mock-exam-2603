import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getMyReservations, cancelReservation } from 'pages/remotes';

export function useMyReservations() {
  const queryClient = useQueryClient();

  const { data: myReservations = [] } = useQuery(['myReservations'], getMyReservations);

  const cancelMutation = useMutation((id: string) => cancelReservation(id), {
    onSuccess: () => {
      queryClient.invalidateQueries(['reservations']);
      queryClient.invalidateQueries(['myReservations']);
    },
  });

  const handleCancel = async (id: string) => {
    await cancelMutation.mutateAsync(id);
  };

  return { myReservations, handleCancel };
}
