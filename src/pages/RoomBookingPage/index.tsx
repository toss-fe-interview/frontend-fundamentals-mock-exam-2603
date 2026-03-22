import { css } from '@emotion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Top, Spacing, Border, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { FilterPanel } from 'pages/components/FilterPanel';
import { AvailableRoomList } from 'pages/components/AvailableRoomList';
import { FeedbackBanner } from 'pages/components/FeedbackBanner';
import { SectionStatusCard } from 'pages/components/SectionStatusCard';
import { getReservationErrorMessage } from 'pages/reservation/errors';
import { useBookingFilterState } from 'pages/reservation/hooks/useBookingFilterState';
import { useCreateReservationMutation } from 'pages/reservation/hooks/useCreateReservationMutation';
import { reservationQueries } from 'pages/reservation/queries';
import { BookingFilter } from 'pages/reservation/types';
import {
  END_TIME_OPTIONS,
  getAvailableFloors,
  getAvailableRooms,
  getTodayDateString,
  START_TIME_OPTIONS,
  validateBookingFilter,
} from 'pages/reservation/utils';

export function RoomBookingPage() {
  const navigate = useNavigate();
  const { filter, patchFilter } = useBookingFilterState();
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const createReservationMutation = useCreateReservationMutation();

  const roomsQuery = useQuery(reservationQueries.rooms());
  const reservationsQuery = useQuery({
    ...reservationQueries.reservations(filter.date),
    enabled: !!filter.date,
  });

  const updateFilter = (patch: Partial<BookingFilter>) => {
    patchFilter(patch);
    setSelectedRoomId(null);
    setSubmitError(null);
  };

  const validationError = validateBookingFilter(filter);
  const hasTimeInputs = filter.startTime !== '' && filter.endTime !== '';
  const isFilterComplete = hasTimeInputs && !validationError;
  const floors = getAvailableFloors(roomsQuery.data ?? []);
  const availableRooms =
    isFilterComplete && roomsQuery.data && reservationsQuery.data
      ? getAvailableRooms({
          rooms: roomsQuery.data,
          reservations: reservationsQuery.data,
          filter,
        })
      : [];

  const handleBook = async () => {
    if (!selectedRoomId) {
      setSubmitError('회의실을 선택해주세요.');
      return;
    }
    if (!filter.startTime || !filter.endTime) {
      setSubmitError('시작 시간과 종료 시간을 선택해주세요.');
      return;
    }
    if (validationError) {
      setSubmitError(validationError);
      return;
    }

    try {
      await createReservationMutation.mutateAsync({
        roomId: selectedRoomId,
        date: filter.date,
        start: filter.startTime,
        end: filter.endTime,
        attendees: filter.attendees,
        equipment: filter.equipment,
      });

      navigate(
        {
          pathname: '/',
          search: `?${new URLSearchParams({ date: filter.date }).toString()}`,
        },
        { state: { message: '예약이 완료되었습니다!' } }
      );
    } catch (error) {
      setSubmitError(getReservationErrorMessage(error, '예약에 실패했습니다.'));
      setSelectedRoomId(null);
    }
  };

  return (
    <div css={css`background: ${colors.white}; padding-bottom: 40px;`}>
      <div css={css`padding: 12px 24px 0;`}>
        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label="뒤로가기"
          css={css`
            background: none; border: none; padding: 0; cursor: pointer; font-size: 14px;
            color: ${colors.grey600}; &:hover { color: ${colors.grey900}; }
          `}
        >
          ← 예약 현황으로
        </button>
      </div>
      <Top.Top03 css={css`padding-left: 24px; padding-right: 24px;`}>
        예약하기
      </Top.Top03>

      {submitError && <FeedbackBanner feedback={{ type: 'error', text: submitError }} />}

      <Spacing size={24} />

      <div css={css`padding: 0 24px;`}>
        {roomsQuery.isLoading && (
          <SectionStatusCard
            tone="loading"
            message="회의실 정보를 불러오는 중입니다."
          />
        )}
        {roomsQuery.isError && (
          <SectionStatusCard
            tone="error"
            message="회의실 정보를 불러오지 못했습니다."
            onRetry={() => {
              roomsQuery.refetch();
            }}
          />
        )}
        {roomsQuery.isSuccess && (
          <FilterPanel
            filter={filter}
            floors={floors}
            minDate={getTodayDateString()}
            startTimeOptions={START_TIME_OPTIONS}
            endTimeOptions={END_TIME_OPTIONS}
            validationError={validationError}
            onFilterChange={updateFilter}
          />
        )}
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {roomsQuery.isSuccess && isFilterComplete && (
        <div css={css`padding: 0 24px;`}>
          {reservationsQuery.isLoading && (
            <SectionStatusCard
              tone="loading"
              message="예약 가능 회의실을 불러오는 중입니다."
            />
          )}
          {reservationsQuery.isError && (
            <SectionStatusCard
              tone="error"
              message="예약 가능 회의실을 불러오지 못했습니다."
              onRetry={() => {
                reservationsQuery.refetch();
              }}
            />
          )}
          {reservationsQuery.isSuccess && (
            <AvailableRoomList
              rooms={availableRooms}
              selectedRoomId={selectedRoomId}
              isSubmitting={createReservationMutation.isLoading}
              onSelectRoom={setSelectedRoomId}
              onSubmit={handleBook}
            />
          )}
        </div>
      )}

      <Spacing size={24} />
    </div>
  );
}
