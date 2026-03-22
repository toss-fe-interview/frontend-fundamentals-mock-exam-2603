import { css } from '@emotion/react';
import { Spacing, Text, Select } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { TIME_SLOTS } from 'constants/index';
import { formatDate } from 'utils/date';
import { EquipmentSelector } from './EquipmentSelector';

interface BookingFilterFormProps {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: string[];
  preferredFloor: number | null;
  floors: number[];
  validationError: string | null;
  onDateChange: (date: string) => void;
  onStartTimeChange: (time: string) => void;
  onEndTimeChange: (time: string) => void;
  onAttendeesChange: (count: number) => void;
  onEquipmentChange: (equipment: string[]) => void;
  onPreferredFloorChange: (floor: number | null) => void;
}

export function BookingFilterForm({
  date,
  startTime,
  endTime,
  attendees,
  equipment,
  preferredFloor,
  floors,
  validationError,
  onDateChange,
  onStartTimeChange,
  onEndTimeChange,
  onAttendeesChange,
  onEquipmentChange,
  onPreferredFloorChange,
}: BookingFilterFormProps) {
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
          onChange={e => onDateChange(e.target.value)}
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
            onChange={e => onStartTimeChange(e.target.value)}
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
            onChange={e => onEndTimeChange(e.target.value)}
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
            onChange={e => onAttendeesChange(Math.max(1, Number(e.target.value)))}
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
              const val = e.target.value;
              onPreferredFloorChange(val === '' ? null : Number(val));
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
        <EquipmentSelector selected={equipment} onChange={onEquipmentChange} />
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
