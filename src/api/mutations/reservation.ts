import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cancelReservation } from 'pages/remotes';
import { ReservationQueryKeys, useReservationQueries } from '../query/reservation';


export const useCancelReservation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => await cancelReservation(id),
    onSuccess: async () => {
        queryClient.invalidateQueries({
          queryKey: [...ReservationQueryKeys.all()],
        })
    },
    // 공통 에러 처리 필요
    onError: (error) => {
      console.error(error)
      // Todo: 현재 500으로만 넘어옴 -> 401, 403 등으로 세분화 필요
      // addToast({ title: '로그인이 필요한 기능입니다' })
    },
  })
}
