import { css } from '@emotion/react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import qs from 'qs';
import { Button } from '_tosslib/components';
import { createReservation } from 'pages/remotes';
import axios from 'axios';
import { queryKeys } from 'pages/queries';
import { filterSchema } from './filterSchema';

interface BookingActionProps {
  selectedRoomId: string | null;
  onError: (message: string) => void;
}

export function BookingAction({ selectedRoomId, onError }: BookingActionProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();

  const parsed = qs.parse(searchParams.toString(), { comma: true });
  const { date, startTime, endTime, attendees, equipment } = filterSchema.parse(parsed);

  const createMutation = useMutation({
    mutationFn: (data: Parameters<typeof createReservation>[0]) => createReservation(data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reservations.byDate(variables.date).queryKey });
      queryClient.invalidateQueries({ queryKey: queryKeys.myReservations.all.queryKey });
    },
  });

  const hasTimeInputs = startTime !== '' && endTime !== '';
  const hasTimeError = hasTimeInputs && (endTime <= startTime || attendees < 1);
  const isFilterComplete = hasTimeInputs && !hasTimeError;

  if (!isFilterComplete) {
    return null;
  }

  const handleBook = async () => {
    if (!selectedRoomId) {
      onError('회의실을 선택해주세요.');
      return;
    }
    if (!startTime || !endTime) {
      onError('시작 시간과 종료 시간을 선택해주세요.');
      return;
    }

    try {
      const result = await createMutation.mutateAsync({
        roomId: selectedRoomId,
        date,
        start: startTime,
        end: endTime,
        attendees,
        equipment,
      });

      if ('ok' in result && result.ok) {
        navigate('/', { state: { message: '예약이 완료되었습니다!' } });
        return;
      }

      const errResult = result as { message?: string };
      onError(errResult.message ?? '예약에 실패했습니다.');
    } catch (err: unknown) {
      let serverMessage = '예약에 실패했습니다.';
      if (axios.isAxiosError(err)) {
        const data = err.response?.data as { message?: string } | undefined;
        serverMessage = data?.message ?? serverMessage;
      }
      onError(serverMessage);
    }
  };

  return (
    <div css={css`padding: 0 24px;`}>
      <Button display="full" onClick={handleBook} disabled={createMutation.isPending}>
        {createMutation.isPending ? '예약 중...' : '확정'}
      </Button>
    </div>
  );
}
