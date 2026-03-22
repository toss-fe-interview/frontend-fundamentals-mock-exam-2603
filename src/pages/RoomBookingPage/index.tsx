import { css } from '@emotion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Top, Spacing, Border, Button, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { formatDate } from 'utils/date';
import { AsyncErrorBoundary } from 'components/AsyncErrorBoundary';
import { AvailableRoomCount, AvailableRoomList, AvailableRoomListSkeleton, BookingFilterForm } from './components';
import type { FilterValues } from './components/BookingFilter/BookingFilterForm';

function parseInitialFilters(): FilterValues & { isComplete: boolean } {
  const params = new URLSearchParams(window.location.search);
  const date = params.get('date') || formatDate(new Date());
  const startTime = params.get('startTime') || '';
  const endTime = params.get('endTime') || '';
  const attendees = Number(params.get('attendees')) || 1;
  const equipment = params.get('equipment') ? params.get('equipment')!.split(',').filter(Boolean) : [];
  const preferredFloor = params.get('floor') ? Number(params.get('floor')) : null;

  const hasTime = startTime !== '' && endTime !== '';
  const isComplete = hasTime && endTime > startTime && attendees >= 1;

  return { date, startTime, endTime, attendees, equipment, preferredFloor, isComplete };
}

export function RoomBookingPage() {
  const navigate = useNavigate();
  const [filterValues, setFilterValues] = useState(parseInitialFilters);

  return (
    <div css={containerStyle}>
      <div css={backButtonWrapperStyle}>
        <button type="button" onClick={() => navigate('/')} aria-label="뒤로가기" css={backButtonStyle}>
          ← 예약 현황으로
        </button>
      </div>
      <Top.Top03 css={topPaddingStyle}>예약하기</Top.Top03>

      <Spacing size={24} />

      {/* 예약 조건 입력 */}
      <div css={sectionStyle}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 조건
        </Text>
        <Spacing size={16} />

        <BookingFilterForm onFilterChange={setFilterValues} />
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {/* 예약 가능 회의실 목록 */}
      {filterValues.isComplete && (
        <div css={sectionStyle}>
          <div css={sectionHeaderStyle}>
            <Text typography="t5" fontWeight="bold" color={colors.grey900}>
              예약 가능 회의실
            </Text>
            <AsyncErrorBoundary pendingFallback={null} rejectedFallback={() => null}>
              <AvailableRoomCount filters={filterValues} />
            </AsyncErrorBoundary>
          </div>
          <Spacing size={16} />

          <AsyncErrorBoundary
            pendingFallback={<AvailableRoomListSkeleton />}
            rejectedFallback={({ error, reset }) => <ErrorFallback message={error.message} onRetry={reset} />}
            resetKeys={[filterValues.date, filterValues.startTime, filterValues.endTime]}
          >
            <AvailableRoomList filters={filterValues} />
          </AsyncErrorBoundary>
        </div>
      )}

      <Spacing size={24} />
    </div>
  );
}

function ErrorFallback({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div css={errorFallbackStyle}>
      <Text typography="t6" color={colors.grey600}>
        데이터를 불러오지 못했습니다.
      </Text>
      <Text typography="t7" color={colors.grey400}>
        {message}
      </Text>
      <Spacing size={12} />
      <Button size="small" style="weak" onClick={onRetry}>
        다시 시도
      </Button>
    </div>
  );
}

const containerStyle = css`
  background: ${colors.white};
  padding-bottom: 40px;
`;

const backButtonWrapperStyle = css`
  padding: 12px 24px 0;
`;

const backButtonStyle = css`
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  font-size: 14px;
  color: ${colors.grey600};
  &:hover {
    color: ${colors.grey900};
  }
`;

const topPaddingStyle = css`
  padding-left: 24px;
  padding-right: 24px;
`;

const sectionStyle = css`
  padding: 0 24px;
`;

const sectionHeaderStyle = css`
  display: flex;
  align-items: baseline;
  gap: 6px;
`;

const errorFallbackStyle = css`
  padding: 40px 0;
  text-align: center;
  background: ${colors.grey50};
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
`;
