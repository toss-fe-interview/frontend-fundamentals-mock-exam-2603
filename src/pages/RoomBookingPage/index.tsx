import { css } from '@emotion/react';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Top, Spacing, Border, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { FilterPanel } from 'pages/components/FilterPanel';
import { AvailableRoomList } from 'pages/components/AvailableRoomList';
import { createReservation } from 'pages/remotes';
import { reservationQueries } from 'pages/reservation/queries';
import { BookingFilter } from 'pages/reservation/types';
import {
  buildBookingSearchParams,
  END_TIME_OPTIONS,
  getAvailableFloors,
  getAvailableRooms,
  getTodayDateString,
  parseBookingSearchParams,
  START_TIME_OPTIONS,
  validateBookingFilter,
} from 'pages/reservation/utils';
import axios from 'axios';

export function RoomBookingPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filter, setFilter] = useState<BookingFilter>(() => parseBookingSearchParams(searchParams));
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    const nextSearchParams = buildBookingSearchParams(filter);

    if (nextSearchParams.toString() !== searchParams.toString()) {
      setSearchParams(nextSearchParams, { replace: true });
    }
  }, [filter, searchParams, setSearchParams]);

  const { data: rooms = [] } = useQuery(reservationQueries.rooms());
  const { data: reservations = [] } = useQuery({
    ...reservationQueries.reservations(filter.date),
    enabled: !!filter.date,
  });

  const createMutation = useMutation(
    (data: Parameters<typeof createReservation>[0]) => createReservation(data),
    {
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries({
          queryKey: reservationQueries.reservations(variables.date).queryKey,
        });
        queryClient.invalidateQueries({ queryKey: reservationQueries.myReservations().queryKey });
      },
    }
  );

  const updateFilter = (patch: Partial<BookingFilter>) => {
    setFilter(currentFilter => ({ ...currentFilter, ...patch }));
    setSelectedRoomId(null);
    setSubmitError(null);
  };

  const validationError = validateBookingFilter(filter);
  const hasTimeInputs = filter.startTime !== '' && filter.endTime !== '';
  const isFilterComplete = hasTimeInputs && !validationError;
  const floors = getAvailableFloors(rooms);
  const availableRooms = isFilterComplete ? getAvailableRooms({ rooms, reservations, filter }) : [];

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
      const result = await createMutation.mutateAsync({
        roomId: selectedRoomId,
        date: filter.date,
        start: filter.startTime,
        end: filter.endTime,
        attendees: filter.attendees,
        equipment: filter.equipment,
      });

      if ('ok' in result && result.ok) {
        navigate(
          {
            pathname: '/',
            search: `?${new URLSearchParams({ date: filter.date }).toString()}`,
          },
          { state: { message: '예약이 완료되었습니다!' } }
        );
        return;
      }

      const errResult = result as { message?: string };
      setSubmitError(errResult.message ?? '예약에 실패했습니다.');
      setSelectedRoomId(null);
    } catch (err: unknown) {
      let serverMessage = '예약에 실패했습니다.';
      if (axios.isAxiosError(err)) {
        const data = err.response?.data as { message?: string } | undefined;
        serverMessage = data?.message ?? serverMessage;
      }
      setSubmitError(serverMessage);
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

      {submitError && (
        <div css={css`padding: 0 24px;`}>
          <Spacing size={12} />
          <div
            css={css`
              padding: 10px 14px; border-radius: 10px; background: ${colors.red50};
              display: flex; align-items: center; gap: 8px;
            `}
          >
            <Text typography="t7" fontWeight="medium" color={colors.red500}>{submitError}</Text>
          </div>
        </div>
      )}

      <Spacing size={24} />

      <div css={css`padding: 0 24px;`}>
        <FilterPanel
          filter={filter}
          floors={floors}
          minDate={getTodayDateString()}
          startTimeOptions={START_TIME_OPTIONS}
          endTimeOptions={END_TIME_OPTIONS}
          validationError={validationError}
          onFilterChange={updateFilter}
        />
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {isFilterComplete && (
        <div css={css`padding: 0 24px;`}>
          <AvailableRoomList
            rooms={availableRooms}
            selectedRoomId={selectedRoomId}
            isSubmitting={createMutation.isLoading}
            onSelectRoom={setSelectedRoomId}
            onSubmit={handleBook}
          />
        </div>
      )}

      <Spacing size={24} />
    </div>
  );
}
