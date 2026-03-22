import { css } from '@emotion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Top, Spacing, Border, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { useRooms } from 'hooks/queries';
import { formatDate } from 'utils/date';
import { MessageBanner } from 'components/MessageBanner';
import { AvailableRoomCount, AvailableRoomList, BookingFilterForm } from './components';
import type { FilterValues } from './components/BookingFilterForm';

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
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: rooms = [] } = useRooms();

  const handleFilterChange = (filters: FilterValues & { isComplete: boolean }) => {
    setFilterValues(filters);
    setErrorMessage(null);
  };

  const floors = [...new Set(rooms.map((r: { floor: number }) => r.floor))].sort((a: number, b: number) => a - b);

  return (
    <div css={containerStyle}>
      <div css={backButtonWrapperStyle}>
        <button type="button" onClick={() => navigate('/')} aria-label="뒤로가기" css={backButtonStyle}>
          ← 예약 현황으로
        </button>
      </div>
      <Top.Top03 css={topPaddingStyle}>예약하기</Top.Top03>

      {errorMessage && (
        <div css={sectionStyle}>
          <Spacing size={12} />
          <MessageBanner message={{ type: 'error', text: errorMessage }} />
        </div>
      )}

      <Spacing size={24} />

      {/* 예약 조건 입력 */}
      <div css={sectionStyle}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 조건
        </Text>
        <Spacing size={16} />

        <BookingFilterForm
          floors={floors}
          onFilterChange={handleFilterChange}
        />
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
            <AvailableRoomCount filters={filterValues} />
          </div>
          <Spacing size={16} />

          <AvailableRoomList
            filters={filterValues}
            onError={setErrorMessage}
          />
        </div>
      )}

      <Spacing size={24} />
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
