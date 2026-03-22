import { css } from '@emotion/react';
import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Spacing, Border, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { getRooms, getReservations, createReservation } from 'pages/remotes';
import axios from 'axios';
import { BookingConditionsSection } from './components/BookingConditionsSection';
import { AvailableRoomsSection } from './components/AvailableRoomsSection';
import { ErrorBanner } from './components/ErrorBanner';
import { RoomBookingHeader } from './components/RoomBookingHeader';
import { formatDate } from 'utils/formatDate';
import { getAvailableRooms } from 'domain/getAvailableRooms';
import { validateBookingInputs } from 'domain/validateBookingInputs';
import { useBookingFilters } from './hooks/useBookingFilters';

export function RoomBookingPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    date,
    startTime,
    endTime,
    attendees,
    equipment,
    preferredFloor,
    selectedRoomId,
    errorMessage,
    setSelectedRoomId,
    setErrorMessage,
    handleFieldChange,
  } = useBookingFilters(searchParams);

  // URL 쿼리 파라미터 동기화
  useEffect(() => {
    const params: Record<string, string> = {};
    if (date) params.date = date;
    if (startTime) params.startTime = startTime;
    if (endTime) params.endTime = endTime;
    if (attendees > 1) params.attendees = String(attendees);
    if (equipment.length > 0) params.equipment = equipment.join(',');
    if (preferredFloor !== null) params.floor = String(preferredFloor);
    setSearchParams(params, { replace: true });
  }, [date, startTime, endTime, attendees, equipment, preferredFloor, setSearchParams]);

  const { data: rooms = [] } = useQuery(['rooms'], getRooms);
  const { data: reservations = [] } = useQuery(['reservations', date], () => getReservations(date), {
    enabled: !!date,
  });

  const createMutation = useMutation(
    (data: { roomId: string; date: string; start: string; end: string; attendees: number; equipment: string[] }) =>
      createReservation(data),
    {
      onSuccess: (_data, variables) => {
        queryClient.invalidateQueries(['reservations', variables.date]);
        queryClient.invalidateQueries(['myReservations']);
      },
    }
  );

  // 입력 검증
  const { validationError, isFilterComplete } = validateBookingInputs({
    startTime,
    endTime,
    attendees,
  });

  // 필터링
  const floors = [...new Set(rooms.map((r: { floor: number }) => r.floor))].sort((a: number, b: number) => a - b);

  const availableRooms = isFilterComplete
    ? getAvailableRooms({
        rooms,
        reservations,
        filters: { date, startTime, endTime, attendees, equipment, preferredFloor },
      })
    : [];

  const handleBook = async () => {
    if (!selectedRoomId) {
      setErrorMessage('회의실을 선택해주세요.');
      return;
    }
    if (!startTime || !endTime) {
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
      <RoomBookingHeader onBack={() => navigate('/')} />

      {errorMessage && <ErrorBanner message={errorMessage} />}

      <Spacing size={24} />

      {/* 예약 조건 입력 */}
      <BookingConditionsSection
        date={date}
        startTime={startTime}
        endTime={endTime}
        attendees={attendees}
        preferredFloor={preferredFloor}
        floors={floors}
        equipment={equipment}
        minDate={formatDate(new Date())}
        onFieldChange={handleFieldChange}
      />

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
        <AvailableRoomsSection
          availableRooms={availableRooms}
          selectedRoomId={selectedRoomId}
          isLoading={createMutation.isLoading}
          onSelectRoom={setSelectedRoomId}
          onBook={handleBook}
        />
      )}

      <Spacing size={24} />
    </div>
  );
}
