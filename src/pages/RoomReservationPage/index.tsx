import { css } from '@emotion/react';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Top, Spacing, Border } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { createReservation, getReservations } from '@/apis/reservation';
import { getRooms } from '@/apis/meetingRoom';
import { ReservationAvailableRoomsSection } from '@/components/RoomReservationPage/ReservationAvailableRoomsSection';
import { ReservationConditionForm } from '@/components/RoomReservationPage/ReservationConditionForm';
import { ReservationFormValidationAlert } from '@/components/RoomReservationPage/ReservationFormValidationAlert';
import { ReservationPageBackNav } from '@/components/RoomReservationPage/ReservationPageBackNav';
import { ReservationRequestErrorBanner } from '@/components/RoomReservationPage/ReservationRequestErrorBanner';
import axios from 'axios';
import { EQUIPMENT_LABELS } from '@/consts/rooms';
import { formatDate } from '@/utils/formatDate';
import {
  getReservationFormValidationError,
  parseReservationSearchParams,
  serializeReservationSearchParams,
} from '@/utils/reservation';
import { getAvailableRooms, getSortedDistinctFloors } from '@/utils/rooms';

/** 응답/에러 본문에서 message 문자열만 안전하게 추출 (타입 단언 없음) */
function getMessageFromUnknown(value: unknown): string | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  if (!('message' in value)) return undefined;
  const message = Reflect.get(value, 'message');
  return typeof message === 'string' ? message : undefined;
}

export function RoomReservationPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialReservationData = parseReservationSearchParams(searchParams, formatDate(new Date()));
  const [date, setDate] = useState(initialReservationData.date);
  const [startTime, setStartTime] = useState(initialReservationData.startTime);
  const [endTime, setEndTime] = useState(initialReservationData.endTime);
  const [attendees, setAttendees] = useState(initialReservationData.attendees);
  const [equipment, setEquipment] = useState<string[]>(initialReservationData.equipment);
  const [preferredFloor, setPreferredFloor] = useState<number | null>(initialReservationData.preferredFloor);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  /** URL 쿼리 파라미터 동기화 */
  useEffect(() => {
    setSearchParams(
      serializeReservationSearchParams({
        date,
        startTime,
        endTime,
        attendees,
        equipment,
        preferredFloor,
      }),
      { replace: true }
    );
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

  /** 필터 변경 시 선택 초기화 */
  const handleFilterChange = () => {
    setSelectedRoomId(null);
    setErrorMessage(null);
  };

  const validationError = getReservationFormValidationError({ startTime, endTime, attendees });
  const hasTimeInputs = startTime !== '' && endTime !== '';
  const isFilterComplete = hasTimeInputs && !validationError;

  const floors = getSortedDistinctFloors(rooms);

  const availableRooms = isFilterComplete
    ? getAvailableRooms({
        rooms,
        reservations,
        date,
        startTime,
        endTime,
        attendees,
        equipment,
        preferredFloor,
      })
    : [];

  const handleReservationSubmit = async () => {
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

      if (typeof result !== 'object' || result === null) {
        setErrorMessage('예약에 실패했습니다.');
        setSelectedRoomId(null);
        return;
      }

      if ('ok' in result && result.ok === true) {
        navigate('/', { state: { message: '예약이 완료되었습니다!' } });
        return;
      }

      setErrorMessage(getMessageFromUnknown(result) ?? '예약에 실패했습니다.');
      setSelectedRoomId(null);
    } catch (err: unknown) {
      let serverMessage = '예약에 실패했습니다.';
      if (axios.isAxiosError(err)) serverMessage = getMessageFromUnknown(err.response?.data) ?? serverMessage;
      setErrorMessage(serverMessage);
      setSelectedRoomId(null);
    }
  };

  const minDate = formatDate(new Date());

  return (
    <div
      css={css`
        background: ${colors.white};
        padding-bottom: 40px;
      `}
    >
      <ReservationPageBackNav onBack={() => navigate('/')} />

      <Top.Top03
        css={css`
          padding-left: 24px;
          padding-right: 24px;
        `}
      >
        예약하기
      </Top.Top03>

      {errorMessage && <ReservationRequestErrorBanner message={errorMessage} />}

      <Spacing size={24} />

      <ReservationConditionForm
        minDate={minDate}
        date={date}
        onDateChange={value => {
          setDate(value);
          handleFilterChange();
        }}
        startTime={startTime}
        onStartTimeChange={value => {
          setStartTime(value);
          handleFilterChange();
        }}
        endTime={endTime}
        onEndTimeChange={value => {
          setEndTime(value);
          handleFilterChange();
        }}
        attendees={attendees}
        onAttendeesChange={value => {
          setAttendees(value);
          handleFilterChange();
        }}
        preferredFloor={preferredFloor}
        onPreferredFloorChange={value => {
          setPreferredFloor(value);
          handleFilterChange();
        }}
        equipment={equipment}
        onEquipmentChange={next => {
          setEquipment(next);
          handleFilterChange();
        }}
        floors={floors}
      />

      {validationError && <ReservationFormValidationAlert message={validationError} />}

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {isFilterComplete && (
        <ReservationAvailableRoomsSection
          rooms={availableRooms}
          selectedRoomId={selectedRoomId}
          onSelectRoom={setSelectedRoomId}
          equipmentLabels={EQUIPMENT_LABELS}
          onConfirm={handleReservationSubmit}
          isSubmitting={createMutation.isLoading}
        />
      )}

      <Spacing size={24} />
    </div>
  );
}
