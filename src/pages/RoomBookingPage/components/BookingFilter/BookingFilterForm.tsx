import { css } from '@emotion/react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Spacing, Text, Select } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { TIME_SLOTS } from 'constants/index';
import { useRooms } from 'hooks/queries';
import { formatDate } from 'utils/date';
import { EquipmentSelector } from './EquipmentSelector';

export interface FilterValues {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: string[];
  preferredFloor: number | null;
}

interface BookingFilterFormProps {
  onFilterChange: (filters: FilterValues & { isComplete: boolean }) => void;
}

function computeIsComplete(values: FilterValues): boolean {
  const hasTime = values.startTime !== '' && values.endTime !== '';
  if (!hasTime) return false;
  if (values.endTime <= values.startTime) return false;
  if (values.attendees < 1) return false;
  return true;
}

export function BookingFilterForm({ onFilterChange }: BookingFilterFormProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: rooms = [] } = useRooms();

  const floors = [...new Set(rooms.map((r: { floor: number }) => r.floor))].sort((a: number, b: number) => a - b);

  const [date, setDate] = useState(searchParams.get('date') || formatDate(new Date()));
  const [startTime, setStartTime] = useState(searchParams.get('startTime') || '');
  const [endTime, setEndTime] = useState(searchParams.get('endTime') || '');
  const [attendees, setAttendees] = useState(Number(searchParams.get('attendees')) || 1);
  const [equipment, setEquipment] = useState<string[]>(
    searchParams.get('equipment') ? searchParams.get('equipment')!.split(',').filter(Boolean) : []
  );
  const [preferredFloor, setPreferredFloor] = useState<number | null>(
    searchParams.get('floor') ? Number(searchParams.get('floor')) : null
  );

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

  // 입력 검증 (UI 표시용)
  let validationError: string | null = null;
  const hasTimeInputs = startTime !== '' && endTime !== '';
  if (hasTimeInputs) {
    if (endTime <= startTime) {
      validationError = '종료 시간은 시작 시간보다 늦어야 합니다.';
    } else if (attendees < 1) {
      validationError = '참석 인원은 1명 이상이어야 합니다.';
    }
  }

  // 부모에게 변경 알림
  const report = (overrides: Partial<FilterValues>) => {
    const values: FilterValues = {
      date, startTime, endTime, attendees, equipment, preferredFloor,
      ...overrides,
    };
    onFilterChange({ ...values, isComplete: computeIsComplete(values) });
  };

  return (
    <>
      {/* 날짜 */}
      <div css={formGroupStyle}>
        <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
          날짜
        </Text>
        <input
          type="date"
          value={date}
          min={formatDate(new Date())}
          onChange={e => {
            setDate(e.target.value);
            report({ date: e.target.value });
          }}
          aria-label="날짜"
          css={dateInputStyle}
        />
      </div>
      <Spacing size={14} />

      {/* 시간 */}
      <div css={formRowStyle}>
        <div css={formColStyle}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
            시작 시간
          </Text>
          <Select
            value={startTime}
            onChange={e => {
              setStartTime(e.target.value);
              report({ startTime: e.target.value });
            }}
            aria-label="시작 시간"
          >
            <option value="">선택</option>
            {TIME_SLOTS.slice(0, -1).map(t => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </div>
        <div css={formColStyle}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
            종료 시간
          </Text>
          <Select
            value={endTime}
            onChange={e => {
              setEndTime(e.target.value);
              report({ endTime: e.target.value });
            }}
            aria-label="종료 시간"
          >
            <option value="">선택</option>
            {TIME_SLOTS.slice(1).map(t => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <Spacing size={14} />

      {/* 참석 인원 + 선호 층 */}
      <div css={formRowStyle}>
        <div css={formColStyle}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
            참석 인원
          </Text>
          <input
            type="number"
            min={1}
            value={attendees}
            onChange={e => {
              const val = Math.max(1, Number(e.target.value));
              setAttendees(val);
              report({ attendees: val });
            }}
            aria-label="참석 인원"
            css={numberInputStyle}
          />
        </div>
        <div css={formColStyle}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
            선호 층
          </Text>
          <Select
            value={preferredFloor ?? ''}
            onChange={e => {
              const val = e.target.value === '' ? null : Number(e.target.value);
              setPreferredFloor(val);
              report({ preferredFloor: val });
            }}
            aria-label="선호 층"
          >
            <option value="">전체</option>
            {floors.map((f: number) => (
              <option key={f} value={f}>
                {f}층
              </option>
            ))}
          </Select>
        </div>
      </div>
      <Spacing size={14} />

      {/* 장비 */}
      <div>
        <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
          필요 장비
        </Text>
        <Spacing size={8} />
        <EquipmentSelector
          selected={equipment}
          onChange={next => {
            setEquipment(next);
            report({ equipment: next });
          }}
        />
      </div>

      {validationError && (
        <>
          <Spacing size={8} />
          <span css={validationTextStyle} role="alert">
            {validationError}
          </span>
        </>
      )}
    </>
  );
}

const formGroupStyle = css`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const dateInputStyle = css`
  box-sizing: border-box;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.5;
  height: 48px;
  background-color: ${colors.grey50};
  border-radius: 12px;
  color: ${colors.grey800};
  width: 100%;
  border: 1px solid ${colors.grey200};
  padding: 0 16px;
  outline: none;
  transition: border-color 0.15s;
  &:focus {
    border-color: ${colors.blue500};
  }
`;

const formRowStyle = css`
  display: flex;
  gap: 12px;
`;

const formColStyle = css`
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
`;

const numberInputStyle = css`
  box-sizing: border-box;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.5;
  height: 48px;
  background-color: ${colors.grey50};
  border-radius: 12px;
  color: ${colors.grey800};
  width: 100%;
  border: 1px solid ${colors.grey200};
  padding: 0 16px;
  outline: none;
  transition: border-color 0.15s;
  &:focus {
    border-color: ${colors.blue500};
  }
`;

const validationTextStyle = css`
  color: ${colors.red500};
  font-size: 14px;
`;
