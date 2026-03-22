import { css } from '@emotion/react';
import { Spacing, Text, Select } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { ALL_EQUIPMENT, EQUIPMENT_LABELS } from 'features/reservation/lib/equipment';
import { TIME_SLOTS } from 'features/reservation/lib/timeline';
import { Equipment } from 'features/reservation/types';
import { RoomBookingFilters } from '../types';

interface BookingFiltersSectionProps {
  filters: RoomBookingFilters;
  minDate: string;
  floors: number[];
  validationError: string | null;
  onDateChange: (date: string) => void;
  onStartTimeChange: (startTime: string) => void;
  onEndTimeChange: (endTime: string) => void;
  onAttendeesChange: (attendees: number) => void;
  onPreferredFloorChange: (preferredFloor: number | null) => void;
  onToggleEquipment: (equipment: Equipment) => void;
}

const fieldInputStyle = css`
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

export function BookingFiltersSection({
  filters,
  minDate,
  floors,
  validationError,
  onDateChange,
  onStartTimeChange,
  onEndTimeChange,
  onAttendeesChange,
  onPreferredFloorChange,
  onToggleEquipment,
}: BookingFiltersSectionProps) {
  return (
    <>
      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 조건
        </Text>
        <Spacing size={16} />

        <div
          css={css`
            display: flex;
            flex-direction: column;
            gap: 6px;
          `}
        >
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
            날짜
          </Text>
          <input
            type="date"
            value={filters.date}
            min={minDate}
            onChange={event => onDateChange(event.target.value)}
            aria-label="날짜"
            css={fieldInputStyle}
          />
        </div>
        <Spacing size={14} />

        <div
          css={css`
            display: flex;
            gap: 12px;
          `}
        >
          <div
            css={css`
              display: flex;
              flex-direction: column;
              gap: 6px;
              flex: 1;
            `}
          >
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
              시작 시간
            </Text>
            <Select value={filters.startTime} onChange={event => onStartTimeChange(event.target.value)} aria-label="시작 시간">
              <option value="">선택</option>
              {TIME_SLOTS.slice(0, -1).map(time => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </Select>
          </div>
          <div
            css={css`
              display: flex;
              flex-direction: column;
              gap: 6px;
              flex: 1;
            `}
          >
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
              종료 시간
            </Text>
            <Select value={filters.endTime} onChange={event => onEndTimeChange(event.target.value)} aria-label="종료 시간">
              <option value="">선택</option>
              {TIME_SLOTS.slice(1).map(time => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <Spacing size={14} />

        <div
          css={css`
            display: flex;
            gap: 12px;
          `}
        >
          <div
            css={css`
              display: flex;
              flex-direction: column;
              gap: 6px;
              flex: 1;
            `}
          >
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
              참석 인원
            </Text>
            <input
              type="number"
              min={1}
              value={filters.attendees}
              onChange={event => onAttendeesChange(Math.max(1, Number(event.target.value)))}
              aria-label="참석 인원"
              css={fieldInputStyle}
            />
          </div>
          <div
            css={css`
              display: flex;
              flex-direction: column;
              gap: 6px;
              flex: 1;
            `}
          >
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
              선호 층
            </Text>
            <Select
              value={filters.preferredFloor ?? ''}
              onChange={event => onPreferredFloorChange(event.target.value === '' ? null : Number(event.target.value))}
              aria-label="선호 층"
            >
              <option value="">전체</option>
              {floors.map(floor => (
                <option key={floor} value={floor}>
                  {floor}층
                </option>
              ))}
            </Select>
          </div>
        </div>
        <Spacing size={14} />

        <div>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
            필요 장비
          </Text>
          <Spacing size={8} />
          <div
            css={css`
              display: flex;
              gap: 8px;
              flex-wrap: wrap;
            `}
          >
            {ALL_EQUIPMENT.map(equipment => {
              const selected = filters.equipment.includes(equipment);

              return (
                <button
                  key={equipment}
                  type="button"
                  onClick={() => onToggleEquipment(equipment)}
                  aria-label={EQUIPMENT_LABELS[equipment]}
                  aria-pressed={selected}
                  css={css`
                    padding: 8px 16px;
                    border-radius: 20px;
                    border: 1px solid ${selected ? colors.blue500 : colors.grey200};
                    background: ${selected ? colors.blue50 : colors.grey50};
                    color: ${selected ? colors.blue600 : colors.grey700};
                    font-size: 14px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.15s;

                    &:hover {
                      border-color: ${selected ? colors.blue500 : colors.grey400};
                    }
                  `}
                >
                  {EQUIPMENT_LABELS[equipment]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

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
    </>
  );
}
