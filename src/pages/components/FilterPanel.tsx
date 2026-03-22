import { css } from '@emotion/react';
import { Text, Spacing, Select } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { EQUIPMENT_LABELS, ALL_EQUIPMENT, START_TIME_OPTIONS, END_TIME_OPTIONS } from 'pages/constants';
import { formatDate } from 'pages/utils';
import type { Equipment } from 'pages/types';
import type { BookingFilterState, BookingFilterActions } from 'pages/hooks/useBookingFilter';

interface FilterPanelProps {
  filter: BookingFilterState;
  actions: BookingFilterActions;
  floors: number[];
  validationError: string | null;
  onFilterChange: () => void;
}

const inputStyle = css`
  box-sizing: border-box; font-size: 16px; font-weight: 500; line-height: 1.5; height: 48px;
  background-color: ${colors.grey50}; border-radius: 12px; color: ${colors.grey800};
  width: 100%; border: 1px solid ${colors.grey200}; padding: 0 16px; outline: none;
  transition: border-color 0.15s; &:focus { border-color: ${colors.blue500}; }
`;

function EquipmentToggle({
  equipment,
  selected,
  onToggle,
}: {
  equipment: Equipment;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={EQUIPMENT_LABELS[equipment]}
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
      {EQUIPMENT_LABELS[equipment]}
    </button>
  );
}

export function FilterPanel({ filter, actions, floors, validationError, onFilterChange }: FilterPanelProps) {
  const handleChange = <T,>(setter: (v: T) => void) => (value: T) => {
    setter(value);
    onFilterChange();
  };

  return (
    <>
      <div css={css`padding: 0 24px;`}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 조건
        </Text>
        <Spacing size={16} />

        {/* 날짜 */}
        <div css={css`display: flex; flex-direction: column; gap: 6px;`}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>날짜</Text>
          <input
            type="date"
            value={filter.date}
            min={formatDate(new Date())}
            onChange={e => handleChange(actions.setDate)(e.target.value)}
            aria-label="날짜"
            css={inputStyle}
          />
        </div>
        <Spacing size={14} />

        {/* 시간 */}
        <div css={css`display: flex; gap: 12px;`}>
          <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>시작 시간</Text>
            <Select
              value={filter.startTime}
              onChange={e => handleChange(actions.setStartTime)(e.target.value)}
              aria-label="시작 시간"
            >
              <option value="">선택</option>
              {START_TIME_OPTIONS.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </Select>
          </div>
          <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>종료 시간</Text>
            <Select
              value={filter.endTime}
              onChange={e => handleChange(actions.setEndTime)(e.target.value)}
              aria-label="종료 시간"
            >
              <option value="">선택</option>
              {END_TIME_OPTIONS.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </Select>
          </div>
        </div>
        <Spacing size={14} />

        {/* 참석 인원 + 선호 층 */}
        <div css={css`display: flex; gap: 12px;`}>
          <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>참석 인원</Text>
            <input
              type="number"
              min={1}
              value={filter.attendees}
              onChange={e => handleChange(actions.setAttendees)(Math.max(1, Number(e.target.value)))}
              aria-label="참석 인원"
              css={inputStyle}
            />
          </div>
          <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>선호 층</Text>
            <Select
              value={filter.preferredFloor ?? ''}
              onChange={e => {
                const val = e.target.value;
                handleChange(actions.setPreferredFloor)(val === '' ? null : Number(val));
              }}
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

        {/* 장비 */}
        <div>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>필요 장비</Text>
          <Spacing size={8} />
          <div css={css`display: flex; gap: 8px; flex-wrap: wrap;`}>
            {ALL_EQUIPMENT.map(eq => (
              <EquipmentToggle
                key={eq}
                equipment={eq}
                selected={filter.equipment.includes(eq)}
                onToggle={() => {
                  const next = filter.equipment.includes(eq)
                    ? filter.equipment.filter(e => e !== eq)
                    : [...filter.equipment, eq];
                  handleChange(actions.setEquipment)(next);
                }}
              />
            ))}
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
