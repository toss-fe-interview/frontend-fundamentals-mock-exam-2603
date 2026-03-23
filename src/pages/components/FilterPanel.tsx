import { css } from '@emotion/react';
import { Text, Spacing, Select } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { START_TIME_SLOTS, END_TIME_SLOTS, ALL_EQUIPMENT, EQUIPMENT_LABELS } from 'pages/constants';
import { DatePicker } from './DatePicker';
import { BookingFilterState, BookingFilterActions } from 'pages/hooks/useBookingFilter';

interface FilterPanelProps {
  state: BookingFilterState;
  actions: BookingFilterActions;
  floors: number[];
}

export function FilterPanel({ state, actions, floors }: FilterPanelProps) {
  const { date, startTime, endTime, attendees, equipment, preferredFloor } = state;

  return (
    <div css={css`padding: 0 24px;`}>
      <Text typography="t5" fontWeight="bold" color={colors.grey900}>예약 조건</Text>
      <Spacing size={16} />

      {/* 날짜 */}
      <div css={css`display: flex; flex-direction: column; gap: 6px;`}>
        <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>날짜</Text>
        <DatePicker value={date} onChange={actions.setDate} />
      </div>
      <Spacing size={14} />

      {/* 시간 */}
      <div css={css`display: flex; gap: 12px;`}>
        <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>시작 시간</Text>
          <Select
            value={startTime}
            onChange={e => actions.setStartTime(e.target.value)}
            aria-label="시작 시간"
          >
            <option value="">선택</option>
            {START_TIME_SLOTS.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </Select>
        </div>
        <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>종료 시간</Text>
          <Select
            value={endTime}
            onChange={e => actions.setEndTime(e.target.value)}
            aria-label="종료 시간"
          >
            <option value="">선택</option>
            {END_TIME_SLOTS.map(t => (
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
            value={attendees}
            onChange={e => actions.setAttendees(Number(e.target.value))}
            aria-label="참석 인원"
            css={css`
              box-sizing: border-box; font-size: 16px; font-weight: 500; line-height: 1.5; height: 48px;
              background-color: ${colors.grey50}; border-radius: 12px; color: ${colors.grey800};
              width: 100%; border: 1px solid ${colors.grey200}; padding: 0 16px; outline: none;
              transition: border-color 0.15s; &:focus { border-color: ${colors.blue500}; }
            `}
          />
        </div>
        <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>선호 층</Text>
          <Select
            value={preferredFloor ?? ''}
            onChange={e => actions.setPreferredFloor(e.target.value === '' ? null : Number(e.target.value))}
            aria-label="선호 층"
          >
            <option value="">전체</option>
            {floors.map(f => (
              <option key={f} value={f}>{f}층</option>
            ))}
          </Select>
        </div>
      </div>
      <Spacing size={14} />

      {/* 장비 */}
      <EquipmentSelector selected={equipment} onChange={actions.setEquipment} />
    </div>
  );
}

interface EquipmentSelectorProps {
  selected: string[];
  onChange: (equipment: string[]) => void;
}

function EquipmentSelector({ selected, onChange }: EquipmentSelectorProps) {
  const toggle = (eq: string) => {
    const next = selected.includes(eq) ? selected.filter(e => e !== eq) : [...selected, eq];
    onChange(next);
  };

  return (
    <div>
      <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>필요 장비</Text>
      <Spacing size={8} />
      <div css={css`display: flex; gap: 8px; flex-wrap: wrap;`}>
        {ALL_EQUIPMENT.map(eq => {
          const isSelected = selected.includes(eq);
          return (
            <button
              key={eq}
              type="button"
              onClick={() => toggle(eq)}
              aria-label={EQUIPMENT_LABELS[eq]}
              aria-pressed={isSelected}
              css={css`
                padding: 8px 16px; border-radius: 20px;
                border: 1px solid ${isSelected ? colors.blue500 : colors.grey200};
                background: ${isSelected ? colors.blue50 : colors.grey50};
                color: ${isSelected ? colors.blue600 : colors.grey700};
                font-size: 14px; font-weight: 500; cursor: pointer; transition: all 0.15s;
                &:hover { border-color: ${isSelected ? colors.blue500 : colors.grey400}; }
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
