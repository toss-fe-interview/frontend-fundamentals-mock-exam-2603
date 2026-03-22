import { css } from '@emotion/react';
import { Text, Spacing, Select } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import type { FilterValues } from './useRoomBooking';
import { DatePicker } from '_tosslib/components/DatePicker';

const EQUIPMENT_LABELS: Record<string, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

const ALL_EQUIPMENT = ['tv', 'whiteboard', 'video', 'speaker'];

const TIME_SLOTS: string[] = [];
for (let h = 9; h <= 20; h++) {
  TIME_SLOTS.push(`${String(h).padStart(2, '0')}:00`);
  if (h < 20) TIME_SLOTS.push(`${String(h).padStart(2, '0')}:30`);
}

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

interface Props {
  values: FilterValues;
  floors: number[];
  validationError: string | null;
  onChange: (next: Partial<FilterValues>) => void;
}

export function FilterPanel({ values, floors, validationError, onChange }: Props) {
  const inputCss = css`
    box-sizing: border-box; font-size: 16px; font-weight: 500; line-height: 1.5; height: 48px;
    background-color: ${colors.grey50}; border-radius: 12px; color: ${colors.grey800};
    width: 100%; border: 1px solid ${colors.grey200}; padding: 0 16px; outline: none;
    transition: border-color 0.15s; &:focus { border-color: ${colors.blue500}; }
  `;

  return (
    <div css={css`padding: 0 24px;`}>
      <Text typography="t5" fontWeight="bold" color={colors.grey900}>
        예약 조건
      </Text>
      <Spacing size={16} />

      {/* 날짜 */}
      <div css={css`display: flex; flex-direction: column; gap: 6px;`}>
        <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>날짜</Text>
        <DatePicker value={values.date} onChange={date => onChange({ date })} />
      </div>
      <Spacing size={14} />

      {/* 시작/종료 시간 */}
      <div css={css`display: flex; gap: 12px;`}>
        <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>시작 시간</Text>
          <Select value={values.startTime} onChange={e => onChange({ startTime: e.target.value })} aria-label="시작 시간">
            <option value="">선택</option>
            {TIME_SLOTS.slice(0, -1).map(t => <option key={t} value={t}>{t}</option>)}
          </Select>
        </div>
        <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>종료 시간</Text>
          <Select value={values.endTime} onChange={e => onChange({ endTime: e.target.value })} aria-label="종료 시간">
            <option value="">선택</option>
            {TIME_SLOTS.slice(1).map(t => <option key={t} value={t}>{t}</option>)}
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
            value={values.attendees}
            onChange={e => onChange({ attendees: Math.max(1, Number(e.target.value)) })}
            aria-label="참석 인원"
            css={inputCss}
          />
        </div>
        <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>선호 층</Text>
          <Select
            value={values.preferredFloor ?? ''}
            onChange={e => onChange({ preferredFloor: e.target.value === '' ? null : Number(e.target.value) })}
            aria-label="선호 층"
          >
            <option value="">전체</option>
            {floors.map(f => <option key={f} value={f}>{f}층</option>)}
          </Select>
        </div>
      </div>
      <Spacing size={14} />

      {/* 필요 장비 */}
      <div>
        <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>필요 장비</Text>
        <Spacing size={8} />
        <div css={css`display: flex; gap: 8px; flex-wrap: wrap;`}>
          {ALL_EQUIPMENT.map(eq => {
            const selected = values.equipment.includes(eq);
            const nextEquipment = selected
              ? values.equipment.filter(e => e !== eq)
              : [...values.equipment, eq];
            return (
              <button
                key={eq}
                type="button"
                onClick={() => onChange({ equipment: nextEquipment })}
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

      {validationError && (
        <div css={css`padding: 0 24px;`}>
          <Spacing size={8} />
          <span css={css`color: ${colors.red500}; font-size: 14px;`} role="alert">{validationError}</span>
        </div>
      )}
    </div>
  );
}
