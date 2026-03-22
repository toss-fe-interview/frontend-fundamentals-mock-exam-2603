import { css } from '@emotion/react';
import { ComponentProps, Suspense, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ErrorBoundary } from 'react-error-boundary';
import { Top, Spacing, Border, Button, Text, Select } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { EQUIPMENT_LABELS, ALL_EQUIPMENT, TIME_SLOTS } from 'constants/reservation';
import { formatDateToYYYYMMDD } from 'utils/format';
import { type Room, filterByCapacity, filterByEquipment, filterByFloor, RoomPolicy } from 'models/room.model';
import { validateTimeRange, hasTimeConflict } from 'models/reservation.model';
import { roomsQueryOptions } from 'queries/rooms-query-options';
import { reservationsQueryOptions } from 'queries/reservations-query-options';
import { useCreateReservationMutation } from 'queries/create-reservation-mutation-options';
import { useBookingDate } from 'hooks/use-booking-date';
import { useBookingStartTime, useBookingEndTime } from 'hooks/use-booking-time';
import { useBookingAttendees } from 'hooks/use-booking-attendees';
import { useBookingEquipment } from 'hooks/use-booking-equipment';
import { useBookingFloor } from 'hooks/use-booking-floor';
import { useSelectedRoomId } from 'hooks/use-selected-room-id';
import { RoomList } from 'components/RoomList';
import { queryKeys } from 'queries/query-keys';

const CLEAR_SELECTION = { clearKeys: ['selectedRoomId'] };

export function RoomBookingPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [date, setDate] = useBookingDate();
  const [startTime, setStartTime] = useBookingStartTime();
  const [endTime, setEndTime] = useBookingEndTime();
  const [attendees, setAttendees] = useBookingAttendees();
  const [equipment, setEquipment] = useBookingEquipment();
  const [preferredFloor, setPreferredFloor] = useBookingFloor();
  const [selectedRoomId, setSelectedRoomId] = useSelectedRoomId();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: reservations = [] } = useQuery(reservationsQueryOptions(date));

  const createMutation = useCreateReservationMutation({
    onSuccess: () => navigate('/', { state: { message: '예약이 완료되었습니다!' } }),
    onError: (msg) => { setErrorMessage(msg); setSelectedRoomId(null); },
  });

  const hasTimeInputs = startTime !== '' && endTime !== '';
  const validationError = hasTimeInputs ? validateTimeRange(startTime, endTime, attendees) : null;
  const isFilterComplete = hasTimeInputs && !validationError;

  const handleBook = () => {
    if (!selectedRoomId) {
      setErrorMessage('회의실을 선택해주세요.');
      return;
    }
    if (!startTime || !endTime) {
      setErrorMessage('시작 시간과 종료 시간을 선택해주세요.');
      return;
    }
    createMutation.mutate({
      roomId: selectedRoomId,
      date,
      start: startTime,
      end: endTime,
      attendees,
      equipment,
    });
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

      <Spacing size={24} />

      <div css={css`padding: 0 24px;`}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>예약 조건</Text>
        <Spacing size={16} />

        <DateInput label="날짜" value={date} onChange={v => { setDate(v, CLEAR_SELECTION); setErrorMessage(null); }} min={formatDateToYYYYMMDD(new Date())} aria-label="날짜" />
        <Spacing size={14} />

        <TimeRangeSelect
          startTime={startTime}
          endTime={endTime}
          onStartTimeChange={v => { setStartTime(v, CLEAR_SELECTION); setErrorMessage(null); }}
          onEndTimeChange={v => { setEndTime(v, CLEAR_SELECTION); setErrorMessage(null); }}
        />
        <Spacing size={14} />

        <div css={css`display: flex; gap: 12px;`}>
          <NumberInput label="참석 인원" value={attendees} onChange={v => { setAttendees(Math.max(1, v), CLEAR_SELECTION); setErrorMessage(null); }} min={1} aria-label="참석 인원" />
          <FloorSelect label="선호 층" value={preferredFloor} onChange={v => { setPreferredFloor(v, CLEAR_SELECTION); setErrorMessage(null); }} />
        </div>
        <Spacing size={14} />

        <EquipmentToggle value={equipment} onChange={v => { setEquipment(v, CLEAR_SELECTION); setErrorMessage(null); }} />
      </div>

      {validationError && (
        <div css={css`padding: 0 24px;`}>
          <Spacing size={8} />
          <span css={css`color: ${colors.red500}; font-size: 14px;`} role="alert">{validationError}</span>
        </div>
      )}

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {isFilterComplete && (
        <div css={css`padding: 0 24px;`}>
          <ErrorBoundary
            FallbackComponent={RoomList.Error}
            onReset={() => queryClient.invalidateQueries({ queryKey: queryKeys.rooms() })}
          >
            <Suspense fallback={<RoomList.Loading />}>
              <RoomList
                filters={[
                  (room: Room) => filterByCapacity(room, attendees),
                  (room: Room) => filterByEquipment(room, equipment),
                  (room: Room) => filterByFloor(room, preferredFloor),
                  (room: Room) => !hasTimeConflict(reservations, room.id, date, startTime, endTime),
                ]}
              />
            </Suspense>
          </ErrorBoundary>

          <Spacing size={16} />

          {errorMessage && (
            <>
              <ErrorBanner text={errorMessage} />
              <Spacing size={12} />
            </>
          )}

          <Button display="full" onClick={handleBook} disabled={createMutation.isPending}>
            {createMutation.isPending ? '예약 중...' : '확정'}
          </Button>
        </div>
      )}

      <Spacing size={24} />
    </div>
  );
}


const inputStyle = css`
  box-sizing: border-box; font-size: 16px; font-weight: 500; line-height: 1.5; height: 48px;
  background-color: ${colors.grey50}; border-radius: 12px; color: ${colors.grey800};
  width: 100%; border: 1px solid ${colors.grey200}; padding: 0 16px; outline: none;
  transition: border-color 0.15s; &:focus { border-color: ${colors.blue500}; }
`;

const fieldStyle = css`display: flex; flex-direction: column; gap: 6px; flex: 1;`;

interface DateInputProps extends Omit<ComponentProps<'input'>, 'onChange' | 'type'> {
  label: string;
  onChange?: (value: string) => void;
}

function DateInput({ label, onChange, ...props }: DateInputProps) {
  return (
    <div css={fieldStyle}>
      <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>{label}</Text>
      <input type="date" onChange={e => onChange?.(e.target.value)} css={inputStyle} {...props} />
    </div>
  );
}

interface NumberInputProps extends Omit<ComponentProps<'input'>, 'onChange' | 'type'> {
  label: string;
  onChange?: (value: number) => void;
}

function NumberInput({ label, onChange, ...props }: NumberInputProps) {
  return (
    <div css={fieldStyle}>
      <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>{label}</Text>
      <input type="number" onChange={e => onChange?.(Number(e.target.value))} css={inputStyle} {...props} />
    </div>
  );
}

interface TimeRangeSelectProps {
  startTime: string;
  endTime: string;
  onStartTimeChange: (value: string) => void;
  onEndTimeChange: (value: string) => void;
}

function TimeRangeSelect({ startTime, endTime, onStartTimeChange, onEndTimeChange }: TimeRangeSelectProps) {
  return (
    <div css={css`display: flex; gap: 12px;`}>
      <div css={fieldStyle}>
        <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>시작 시간</Text>
        <Select value={startTime} onChange={e => onStartTimeChange(e.target.value)} aria-label="시작 시간">
          <option value="">선택</option>
          {TIME_SLOTS.slice(0, -1).map(t => <option key={t} value={t}>{t}</option>)}
        </Select>
      </div>
      <div css={fieldStyle}>
        <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>종료 시간</Text>
        <Select value={endTime} onChange={e => onEndTimeChange(e.target.value)} aria-label="종료 시간">
          <option value="">선택</option>
          {TIME_SLOTS.slice(1).map(t => <option key={t} value={t}>{t}</option>)}
        </Select>
      </div>
    </div>
  );
}

interface FloorSelectProps {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
}

function FloorSelect({ label, value, onChange }: FloorSelectProps) {
  const { data: rooms = [] } = useQuery(roomsQueryOptions());
  const floors = RoomPolicy.getFloors(rooms);

  return (
    <div css={fieldStyle}>
      <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>{label}</Text>
      <Select
        value={value ?? ''}
        onChange={e => onChange(e.target.value === '' ? null : Number(e.target.value))}
        aria-label="선호 층"
      >
        <option value="">전체</option>
        {floors.map(f => <option key={f} value={f}>{f}층</option>)}
      </Select>
    </div>
  );
}

interface EquipmentToggleProps {
  value: string[];
  onChange: (value: string[]) => void;
}

function ErrorBanner({ text }: { text: string }) {
  return (
    <div
      css={css`
        padding: 10px 14px; border-radius: 10px; background: ${colors.red50};
        display: flex; align-items: center; gap: 8px;
      `}
    >
      <Text typography="t7" fontWeight="medium" color={colors.red500}>{text}</Text>
    </div>
  );
}

function EquipmentToggle({ value, onChange }: EquipmentToggleProps) {
  return (
    <div>
      <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>필요 장비</Text>
      <Spacing size={8} />
      <div css={css`display: flex; gap: 8px; flex-wrap: wrap;`}>
        {ALL_EQUIPMENT.map(eq => {
          const selected = value.includes(eq);
          return (
            <button
              key={eq}
              type="button"
              onClick={() => {
                const next = selected ? value.filter(e => e !== eq) : [...value, eq];
                onChange(next);
              }}
              aria-label={EQUIPMENT_LABELS[eq]}
              aria-pressed={selected}
              css={css`
                padding: 8px 16px; border-radius: 20px;
                border: 1px solid ${selected ? colors.blue500 : colors.grey200};
                background: ${selected ? colors.blue50 : colors.grey50};
                color: ${selected ? colors.blue600 : colors.grey700};
                font-size: 14px; font-weight: 500; cursor: pointer; transition: all 0.15s;
                &:hover { border-color: ${selected ? colors.blue500 : colors.grey400}; }
              `}
            >
              {EQUIPMENT_LABELS[eq]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
