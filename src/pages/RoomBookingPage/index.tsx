import { css } from '@emotion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Top, Spacing, Button, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { reservationMutation } from 'mutations/reservation.mutation';
import axios from 'axios';
import { useBookingFilters } from './hooks/useBookingFilters';
import type { BookingFilters } from './hooks/useBookingFilters';
import { BookingFilter } from './components/BookingFilter';
import { AvailableRoomList } from './components/AvailableRoomList';
import { Divider } from 'components/Divider';

export function RoomBookingPage() {
  const navigate = useNavigate();
  const { filters, setFilters } = useBookingFilters();

  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const createMutation = useMutation(reservationMutation.create());

  const hasTimeInputs = filters.startTime !== '' && filters.endTime !== '';
  const hasValidationError = hasTimeInputs && (filters.endTime <= filters.startTime || filters.attendees < 1);
  const isFilterComplete = hasTimeInputs && !hasValidationError;

  function handleFilterChange(partialFilters: Partial<BookingFilters>) {
    setFilters(partialFilters);
    setSelectedRoomId(null);
    setErrorMessage(null);
  }

  async function handleBooking() {
    if (selectedRoomId == null) {
      setErrorMessage('회의실을 선택해주세요.');
      return;
    }
    if (!filters.startTime || !filters.endTime) {
      setErrorMessage('시작 시간과 종료 시간을 선택해주세요.');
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

      if (result.ok) {
        navigate('/', { state: { message: '예약이 완료되었습니다!' } });
        return;
      }

      setErrorMessage(result.message ?? '예약에 실패했습니다.');
      setSelectedRoomId(null);
    } catch (error: unknown) {
      let serverMessage = '예약에 실패했습니다.';
      if (axios.isAxiosError(error)) {
        const data = error.response?.data;
        if (data != null && typeof data === 'object' && 'message' in data && typeof data.message === 'string') {
          serverMessage = data.message;
        }
      }
      setErrorMessage(serverMessage);
      setSelectedRoomId(null);
    }
  }

  return (
    <div
      css={css`
        background: ${colors.white};
        padding-bottom: 40px;
      `}
    >
      <div
        css={css`
          padding: 12px 24px 0;
        `}
      >
        <button
          type="button"
          aria-label="뒤로가기"
          onClick={() => navigate('/')}
          css={css`
            background: none;
            border: none;
            padding: 0;
            cursor: pointer;
            font-size: 14px;
            color: ${colors.grey600};
            &:hover {
              color: ${colors.grey900};
            }
          `}
        >
          ← 예약 현황으로
        </button>
      </div>

      <Top.Top03
        css={css`
          padding-left: 24px;
          padding-right: 24px;
        `}
      >
        예약하기
      </Top.Top03>

      {errorMessage != null && <MessageBanner message={errorMessage} variant="error" />}
      <Spacing size={24} />

      <BookingFilter title="예약 조건" filters={filters} onFilterChange={handleFilterChange} />

      <Divider />

      {isFilterComplete && (
        <>
          <AvailableRoomList
            title="예약 가능 회의실"
            selectedRoomId={selectedRoomId}
            onSelectRoom={setSelectedRoomId}
          />
          <div
            css={css`
              padding: 16px 24px 0;
            `}
          >
            <Button display="full" onClick={handleBooking} disabled={createMutation.isPending}>
              {createMutation.isPending ? '예약 중...' : '확정'}
            </Button>
          </div>
        </>
      )}

      <Spacing size={24} />
    </div>
  );
}

interface MessageBannerProps {
  message: string;
  variant: 'success' | 'error';
}

function MessageBanner({ message, variant }: MessageBannerProps) {
  const isSuccess = variant === 'success';

  return (
    <div
      css={css`
        padding: 0 24px;
      `}
    >
      <Spacing size={12} />
      <div
        css={css`
          padding: 10px 14px;
          border-radius: 10px;
          background: ${isSuccess ? colors.blue50 : colors.red50};
          display: flex;
          align-items: center;
          gap: 8px;
        `}
      >
        <Text typography="t7" fontWeight="medium" color={isSuccess ? colors.blue600 : colors.red500}>
          {message}
        </Text>
      </div>
    </div>
  );
}
