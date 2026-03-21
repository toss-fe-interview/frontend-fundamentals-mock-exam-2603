import { css } from '@emotion/react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import qs from 'qs';
import { Button } from '_tosslib/components';
import { createReservation } from 'pages/remotes';
import axios from 'axios';
import { queryKeys } from 'pages/queries';
import { isEquipment, formatDate } from './FilterPanel';

interface BookingActionProps {
  selectedRoomId: string | null;
  onError: (message: string) => void;
}

export function BookingAction({ selectedRoomId, onError }: BookingActionProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();

  const parsed = qs.parse(searchParams.toString(), { comma: true });

  const date = typeof parsed.date === 'string' && parsed.date ? parsed.date : formatDate(new Date());
  const startTime = typeof parsed.startTime === 'string' ? parsed.startTime : '';
  const endTime = typeof parsed.endTime === 'string' ? parsed.endTime : '';
  const attendees = Math.max(1, typeof parsed.attendees === 'string' && parsed.attendees ? Number(parsed.attendees) : 1);

  const rawEquipment = parsed.equipment;
  const equipment = Array.isArray(rawEquipment)
    ? rawEquipment.filter(isEquipment)
    : typeof rawEquipment === 'string' && rawEquipment
    ? [rawEquipment].filter(isEquipment)
    : [];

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
