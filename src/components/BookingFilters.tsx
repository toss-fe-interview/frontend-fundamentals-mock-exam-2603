import { css } from '@emotion/react';
import { ComponentProps } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Text, Spacing, Select } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { EQUIPMENT_LABELS, ALL_EQUIPMENT, TIME_SLOTS } from 'constants/reservation';
import { formatDateToYYYYMMDD } from 'utils/format';
import { RoomPolicy } from 'models/room.model';
import { validateTimeRange } from 'models/reservation.model';
import { roomsQueryOptions } from 'queries/rooms-query-options';
import { useBookingDate } from 'hooks/use-booking-date';
import { useBookingStartTime, useBookingEndTime } from 'hooks/use-booking-time';
import { useBookingAttendees } from 'hooks/use-booking-attendees';
import { useBookingEquipment } from 'hooks/use-booking-equipment';
import { useBookingFloor } from 'hooks/use-booking-floor';

export function BookingFilters() {
  const [date, setDate] = useBookingDate();
  const [startTime, setStartTime] = useBookingStartTime();
  const [endTime, setEndTime] = useBookingEndTime();
  const [attendees, setAttendees] = useBookingAttendees();
  const [equipment, setEquipment] = useBookingEquipment();
  const [preferredFloor, setPreferredFloor] = useBookingFloor();

  const { data: rooms = [] } = useQuery(roomsQueryOptions());
  const floors = RoomPolicy.getFloors(rooms);

  const hasTimeInputs = startTime !== '' && endTime !== '';
  const validationError = hasTimeInputs ? validateTimeRange(startTime, endTime, attendees) : null;

  return (
    <>
      <div css={css`padding: 0 24px;`}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 조건
        </Text>
        <Spacing size={16} />

        <div css={css`display: flex; flex-direction: column; gap: 6px;`}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>날짜</Text>
          <DateInput
            value={date}
            onChange={setDate}
            min={formatDateToYYYYMMDD(new Date())}
            aria-label="날짜"
          />
        </div>
        <Spacing size={14} />

        <div css={css`display: flex; gap: 12px;`}>
          <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>시작 시간</Text>
            <Select
              value={startTime}
              onChange={e => setStartTime(e.target.value)}
              aria-label="시작 시간"
            >
              <option value="">선택</option>
              {TIME_SLOTS.slice(0, -1).map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </Select>
          </div>
          <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>종료 시간</Text>
            <Select
              value={endTime}
              onChange={e => setEndTime(e.target.value)}
              aria-label="종료 시간"
            >
              <option value="">선택</option>
              {TIME_SLOTS.slice(1).map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </Select>
          </div>
        </div>
        <Spacing size={14} />

        <div css={css`display: flex; gap: 12px;`}>
          <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>참석 인원</Text>
            <NumberInput
              value={attendees}
              onChange={v => setAttendees(Math.max(1, v))}
              min={1}
              aria-label="참석 인원"
            />
          </div>
          <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>선호 층</Text>
            <Select
              value={preferredFloor ?? ''}
              onChange={e => setPreferredFloor(e.target.value === '' ? null : Number(e.target.value))}
              aria-label="선호 층"
            >
              <option value="">전체</option>
              {floors.map((f: number) => (
                <option key={f} value={f}>{f}층</option>
              ))}
            </Select>
          </div>
        </div>
        <Spacing size={14} />

        <div>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>필요 장비</Text>
          <Spacing size={8} />
          <div css={css`display: flex; gap: 8px; flex-wrap: wrap;`}>
            {ALL_EQUIPMENT.map(eq => {
              const selected = equipment.includes(eq);
              return (
                <button
                  key={eq}
                  type="button"
                  onClick={() => {
                    const next = selected ? equipment.filter(e => e !== eq) : [...equipment, eq];
                    setEquipment(next);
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
      </div>

      {validationError && (
        <div css={css`padding: 0 24px;`}>
          <Spacing size={8} />
          <span css={css`color: ${colors.red500}; font-size: 14px;`} role="alert">{validationError}</span>
        </div>
      )}
    </>
  );
}

// 지역 컴포넌트

const inputStyle = css`
  box-sizing: border-box; font-size: 16px; font-weight: 500; line-height: 1.5; height: 48px;
  background-color: ${colors.grey50}; border-radius: 12px; color: ${colors.grey800};
  width: 100%; border: 1px solid ${colors.grey200}; padding: 0 16px; outline: none;
  transition: border-color 0.15s; &:focus { border-color: ${colors.blue500}; }
`;

interface DateInputProps extends Omit<ComponentProps<'input'>, 'onChange' | 'type'> {
  onChange?: (value: string) => void;
}

function DateInput({ onChange, ...props }: DateInputProps) {
  return (
    <input
      type="date"
      onChange={e => onChange?.(e.target.value)}
      css={inputStyle}
      {...props}
    />
  );
}

interface NumberInputProps extends Omit<ComponentProps<'input'>, 'onChange' | 'type'> {
  onChange?: (value: number) => void;
}

function NumberInput({ onChange, ...props }: NumberInputProps) {
  return (
    <input
      type="number"
      onChange={e => onChange?.(Number(e.target.value))}
      css={inputStyle}
      {...props}
    />
  );
}
