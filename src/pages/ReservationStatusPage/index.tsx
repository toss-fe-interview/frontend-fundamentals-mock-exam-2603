import { css } from '@emotion/react';
import { Suspense, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Top, Spacing, Border, Button, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { cancelReservation } from 'pages/remotes';
import { formatDate } from 'utils/date';
import { DatePicker } from '../../components/DatePicker';
import { ReservationTimeline } from './ReservationTimeline';
import { MyReservationList } from './MyReservationList';
import { useStatusMessage } from './hooks/useStatusMessage';

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [date, setDate] = useState(formatDate(new Date()));
  const { message, showSuccess, showError } = useStatusMessage();

  const cancelMutation = useMutation({
    mutationFn: (id: string) => cancelReservation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      queryClient.invalidateQueries({ queryKey: ['myReservations'] });
    },
  });

  const handleCancel = async (id: string) => {
    try {
      await cancelMutation.mutateAsync(id);
      showSuccess('예약이 취소되었습니다.');
    } catch {
      showError('취소에 실패했습니다.');
    }
  };

  return (
    <div
      css={css`
        background: ${colors.white};
        padding-bottom: 40px;
      `}
    >
      <Top.Top03
        css={css`
          padding-left: 24px;
          padding-right: 24px;
        `}
      >
        회의실 예약
      </Top.Top03>

      <Spacing size={24} />

      {/* 날짜 선택 */}
      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          날짜 선택
        </Text>

        <Spacing size={16} />

        <DatePicker
          value={date}
          onChange={date => {
            setDate(date);
          }}
        />
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {/* 예약 현황 타임라인 */}
      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 현황
        </Text>

        <Spacing size={16} />

        {/** @memo 테스트 환경 고려를 위해 date 분기 처리 */}
        {date && (
          <Suspense fallback={null}>
            <ReservationTimeline date={date} />
          </Suspense>
        )}
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {/* 메시지 배너 */}
      {message && (
        <div
          css={css`
            padding: 0 24px;
          `}
        >
          <div
            css={css`
              padding: 10px 14px;
              border-radius: 10px;
              background: ${message.type === 'success' ? colors.blue50 : colors.red50};
              display: flex;
              align-items: center;
              gap: 8px;
            `}
          >
            <Text
              typography="t7"
              fontWeight="medium"
              color={message.type === 'success' ? colors.blue600 : colors.red500}
            >
              {message.text}
            </Text>
          </div>

          <Spacing size={12} />
        </div>
      )}

      {/* 내 예약 목록 */}
      <Suspense fallback={null}>
        <MyReservationList
          renderHeader={list => (
            <div
              css={css`
                display: flex;
                align-items: baseline;
                gap: 6px;
              `}
            >
              <Text typography="t5" fontWeight="bold" color={colors.grey900}>
                내 예약
              </Text>

              {list.length > 0 && (
                <Text typography="t7" fontWeight="medium" color={colors.grey500}>
                  {list.length}건
                </Text>
              )}
            </div>
          )}
          onCancel={handleCancel}
        />
      </Suspense>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {/* 예약하기 버튼 */}
      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <Button display="full" onClick={() => navigate('/booking')}>
          예약하기
        </Button>
      </div>
      <Spacing size={24} />
    </div>
  );
}
