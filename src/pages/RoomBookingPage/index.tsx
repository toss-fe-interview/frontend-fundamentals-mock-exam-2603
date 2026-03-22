import { css } from '@emotion/react';
import { Suspense, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Top, Spacing, Border, Button, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { createReservation } from 'pages/remotes';
import axios from 'axios';
import { BookingFilterForm } from './BookingFilterForm';
import { AvailableRoomList } from './AvailableRoomList';
import { useBookingParams } from './hooks/useBookingParams';

const MIN_ATTENDEES = 1;

export function RoomBookingPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { date, startTime, endTime, attendees, equipment } = useBookingParams();

  const createMutation = useMutation({
    mutationFn: (data: {
      roomId: string;
      date: string;
      start: string;
      end: string;
      attendees: number;
      equipment: string[];
    }) => createReservation(data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['reservations', variables.date] });
      queryClient.invalidateQueries({ queryKey: ['myReservations'] });
    },
  });

  // 필터 변경 시 선택 초기화
  const handleFilterChange = () => {
    setSelectedRoomId(null);
    setErrorMessage(null);
  };

  const hasTimeInputs = startTime !== '' && endTime !== '';

  const getValidationError = (isReady: boolean): string | null => {
    if (!isReady) {
      return null;
    }

    if (endTime <= startTime) {
      return '종료 시간은 시작 시간보다 늦어야 합니다.';
    }

    if (attendees < MIN_ATTENDEES) {
      return `참석 인원은 ${MIN_ATTENDEES}명 이상이어야 합니다.`;
    }

    return null;
  };

  const validationError = getValidationError(hasTimeInputs);
  const isFilterComplete = hasTimeInputs && !validationError;

  const handleBook = async () => {
    if (!selectedRoomId) {
      setErrorMessage('회의실을 선택해주세요.');

      return;
    }

    if (!(startTime && endTime)) {
      setErrorMessage('시작 시간과 종료 시간을 선택해주세요.');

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

      setErrorMessage(errResult.message ?? '예약에 실패했습니다.');
      setSelectedRoomId(null);
    } catch (err: unknown) {
      let serverMessage = '예약에 실패했습니다.';

      if (axios.isAxiosError(err)) {
        const data = err.response?.data as { message?: string } | undefined;
        serverMessage = data?.message ?? serverMessage;
      }

      setErrorMessage(serverMessage);
      setSelectedRoomId(null);
    }
  };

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
          onClick={() => navigate('/')}
          aria-label="뒤로가기"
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

      {errorMessage && (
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
              background: ${colors.red50};
              display: flex;
              align-items: center;
              gap: 8px;
            `}
          >
            <Text typography="t7" fontWeight="medium" color={colors.red500}>
              {errorMessage}
            </Text>
          </div>
        </div>
      )}

      <Spacing size={24} />

      {/* 예약 조건 입력 */}
      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 조건
        </Text>

        <Spacing size={16} />

        <BookingFilterForm onFilterChange={handleFilterChange} />
      </div>

      {validationError && (
        <div
          css={css`
            padding: 0 24px;
          `}
        >
          <Spacing size={8} />

          <span
            css={css`
              color: ${colors.red500};
              font-size: 14px;
            `}
            role="alert"
          >
            {validationError}
          </span>
        </div>
      )}

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {/* 예약 가능 회의실 목록 */}
      {isFilterComplete && (
        <div
          css={css`
            padding: 0 24px;
          `}
        >
          {/** @memo 테스트 환경 고려를 위해 date 분기 처리 */}
          {date && (
            <Suspense fallback={null}>
              <AvailableRoomList
                renderHeader={rooms => (
                  <div
                    css={css`
                      display: flex;
                      align-items: baseline;
                      gap: 6px;
                    `}
                  >
                    <Text typography="t5" fontWeight="bold" color={colors.grey900}>
                      예약 가능 회의실
                    </Text>

                    {rooms.length > 0 && (
                      <Text typography="t7" fontWeight="medium" color={colors.grey500}>
                        {rooms.length}개
                      </Text>
                    )}
                  </div>
                )}
                selectedRoomId={selectedRoomId}
                onSelect={id => {
                  setSelectedRoomId(id);
                }}
              />
            </Suspense>
          )}

          <Spacing size={16} />

          <Button display="full" onClick={handleBook} disabled={createMutation.isPending}>
            {createMutation.isPending ? '예약 중...' : '확정'}
          </Button>
        </div>
      )}

      <Spacing size={24} />
    </div>
  );
}
