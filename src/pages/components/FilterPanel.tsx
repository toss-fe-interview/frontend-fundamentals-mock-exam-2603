import { css } from '@emotion/react';

import { Select, Spacing, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { Equipment } from '_tosslib/server/types';
import { ALL_EQUIPMENT, EQUIPMENT_LABELS } from 'pages/reservation/constants';
import { BookingFilter } from 'pages/reservation/types';

interface FilterPanelProps {
  filter: BookingFilter;
  floors: number[];
  minDate: string;
  startTimeOptions: string[];
  endTimeOptions: string[];
  validationError: string | null;
  onFilterChange: (patch: Partial<BookingFilter>) => void;
}

export function FilterPanel({
  filter,
  floors,
  minDate,
  startTimeOptions,
  endTimeOptions,
  validationError,
  onFilterChange,
}: FilterPanelProps) {
  return (
    <div>
      <Text typography="t5" fontWeight="bold" color={colors.grey900}>
        예약 조건
      </Text>
      <Spacing size={16} />

      <div css={css`display: flex; flex-direction: column; gap: 6px;`}>
        <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
          날짜
        </Text>
        <input
          type="date"
          value={filter.date}
          min={minDate}
          onChange={event => onFilterChange({ date: event.target.value })}
          aria-label="날짜"
          css={css`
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
          `}
        />
      </div>
      <Spacing size={14} />

      <div css={css`display: flex; gap: 12px;`}>
        <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
            시작 시간
          </Text>
          <Select
            value={filter.startTime}
            onChange={event => onFilterChange({ startTime: event.target.value })}
            aria-label="시작 시간"
          >
            <option value="">선택</option>
            {startTimeOptions.map(time => (
              <option key={time} value={time}>
                {time}
              </option>
            ))}
          </Select>
        </div>
        <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
            종료 시간
          </Text>
          <Select
            value={filter.endTime}
            onChange={event => onFilterChange({ endTime: event.target.value })}
            aria-label="종료 시간"
          >
            <option value="">선택</option>
            {endTimeOptions.map(time => (
              <option key={time} value={time}>
                {time}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <Spacing size={14} />

      <div css={css`display: flex; gap: 12px;`}>
        <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
            참석 인원
          </Text>
          <input
            type="number"
            min={1}
            value={filter.attendees}
            onChange={event => onFilterChange({ attendees: Math.max(1, Number(event.target.value)) })}
            aria-label="참석 인원"
            css={css`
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
            `}
          />
        </div>
        <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
            선호 층
          </Text>
          <Select
            value={filter.preferredFloor ?? ''}
            onChange={event =>
              onFilterChange({
                preferredFloor: event.target.value === '' ? null : Number(event.target.value),
              })
            }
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
        <div css={css`display: flex; gap: 8px; flex-wrap: wrap;`}>
          {ALL_EQUIPMENT.map(equipment => {
            const isSelected = filter.equipment.includes(equipment);

            return (
              <button
                key={equipment}
                type="button"
                onClick={() =>
                  onFilterChange({
                    equipment: toggleEquipment(filter.equipment, equipment),
                  })
                }
                aria-label={EQUIPMENT_LABELS[equipment]}
                aria-pressed={isSelected}
                css={css`
                  padding: 8px 16px;
                  border-radius: 20px;
                  border: 1px solid ${isSelected ? colors.blue500 : colors.grey200};
                  background: ${isSelected ? colors.blue50 : colors.grey50};
                  color: ${isSelected ? colors.blue600 : colors.grey700};
                  font-size: 14px;
                  font-weight: 500;
                  cursor: pointer;
                  transition: all 0.15s;

                  &:hover {
                    border-color: ${isSelected ? colors.blue500 : colors.grey400};
                  }
                `}
              >
                {EQUIPMENT_LABELS[equipment]}
              </button>
            );
          })}
        </div>
      </div>

      {validationError && (
        <div css={css`padding-top: 8px;`}>
          <span css={css`color: ${colors.red500}; font-size: 14px;`} role="alert">
            {validationError}
          </span>
        </div>
      )}
    </div>
  );
}

function toggleEquipment(currentEquipment: Equipment[], nextEquipment: Equipment): Equipment[] {
  return currentEquipment.includes(nextEquipment)
    ? currentEquipment.filter(equipment => equipment !== nextEquipment)
    : [...currentEquipment, nextEquipment];
}
