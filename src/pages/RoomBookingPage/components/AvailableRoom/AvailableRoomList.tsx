import { css } from '@emotion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Spacing, Button, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { useCreateReservation } from 'hooks/mutations';
import { MessageBanner } from 'components/MessageBanner';
import axios from 'axios';
import type { FilterValues } from '../BookingFilter/BookingFilterForm';
import { RoomCard } from './RoomCard';
import { useAvailableRooms } from '../../hooks/useAvailableRooms';

interface AvailableRoomListProps {
  filters: FilterValues;
}

export function AvailableRoomList({ filters }: AvailableRoomListProps) {
  const navigate = useNavigate();

  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const availableRooms = useAvailableRooms(filters);
  const createMutation = useCreateReservation();

  const handleBook = async () => {
    if (!selectedRoomId) {
      setMutationError('회의실을 선택해주세요.');
      return;
    }

    try {
      const result = await createMutation.mutateAsync({
        roomId: selectedRoomId,
        date: filters.date,
        start: filters.startTime,
        end: filters.endTime,
        attendees: filters.attendees,
        equipment: filters.equipment,
      });

      if ('ok' in result && result.ok) {
        navigate('/', { state: { message: '예약이 완료되었습니다!' } });
        return;
      }

      const errResult = result as { message?: string };
      setMutationError(errResult.message ?? '예약에 실패했습니다.');
      setSelectedRoomId(null);
    } catch (err: unknown) {
      let serverMessage = '예약에 실패했습니다.';
      if (axios.isAxiosError(err)) {
        const data = err.response?.data as { message?: string } | undefined;
        serverMessage = data?.message ?? serverMessage;
      }
      setMutationError(serverMessage);
      setSelectedRoomId(null);
    }
  };

  return (
    <>
      {mutationError && (
        <>
          <MessageBanner message={{ type: 'error', text: mutationError }} />
          <Spacing size={12} />
        </>
      )}

      {availableRooms.length === 0 ? (
        <div css={emptyStateStyle}>
          <Text typography="t6" color={colors.grey500}>
            조건에 맞는 회의실이 없습니다.
          </Text>
        </div>
      ) : (
        <div css={listStyle}>
          {availableRooms.map(room => (
            <RoomCard
              key={room.id}
              room={room}
              isSelected={selectedRoomId === room.id}
              onSelect={() => {
                setSelectedRoomId(room.id);
                setMutationError(null);
              }}
            />
          ))}
        </div>
      )}

      <Spacing size={16} />
      <Button display="full" onClick={handleBook} disabled={createMutation.isLoading}>
        {createMutation.isLoading ? '예약 중...' : '확정'}
      </Button>
    </>
  );
}

const emptyStateStyle = css`
  padding: 40px 0;
  text-align: center;
  background: ${colors.grey50};
  border-radius: 14px;
`;

const listStyle = css`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;
