import { css } from '@emotion/react';
import { useQuery } from '@tanstack/react-query';
import { Spacing, Text, Select } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { roomsQueryOptions } from './api/queries';
import { EQUIPMENT_LABELS, ALL_EQUIPMENT } from 'pages/domain/equipment';
import { formatDate } from 'pages/utils';
import type { Room, Equipment } from '_tosslib/server/types';
import { useBookingFilter } from './useBookingFilter';

const TIME_SLOTS: string[] = [];
for (let h = 9; h <= 20; h++) {
  TIME_SLOTS.push(`${String(h).padStart(2, '0')}:00`);
  if (h < 20) {
    TIME_SLOTS.push(`${String(h).padStart(2, '0')}:30`);
  }
}

export function BookingFilterSection() {
  return (
    <>
      <div css={css`padding: 0 24px;`}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 조건
        </Text>
        <Spacing size={16} />

        <DateFilter />
        <Spacing size={14} />
        <TimeFilter />
        <Spacing size={14} />
        <div css={css`display: flex; gap: 12px;`}>
          <AttendeesFilter />
          <FloorFilter />
        </div>
        <Spacing size={14} />
        <EquipmentFilter />
      </div>

      <ValidationError />
    </>
  );
}

function DateFilter() {
  const { filterOption, updateFilter } = useBookingFilter();

  return (
    <div css={css`display: flex; flex-direction: column; gap: 6px;`}>
      <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>날짜</Text>
      <input
        type="date"
        value={filterOption.date}
        min={formatDate(new Date())}
        onChange={e => updateFilter({ date: e.target.value })}
        aria-label="날짜"
        css={inputStyle}
      />
    </div>
  );
}

function TimeFilter() {
  const { filterOption, updateFilter } = useBookingFilter();

  return (
    <div css={css`display: flex; gap: 12px;`}>
      <TimeSelect
        label="시작 시간"
        value={filterOption.startTime}
        slots={TIME_SLOTS.slice(0, -1)}
        onChange={value => updateFilter({ startTime: value })}
      />
      <TimeSelect
        label="종료 시간"
        value={filterOption.endTime}
        slots={TIME_SLOTS.slice(1)}
        onChange={value => updateFilter({ endTime: value })}
      />
    </div>
  );
}

function TimeSelect({ label, value, slots, onChange }: {
  label: string;
  value: string;
  slots: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
      <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>{label}</Text>
      <Select
        value={value}
        onChange={e => onChange(e.target.value)}
        aria-label={label}
      >
        <option value="">선택</option>
        {slots.map(t => (
          <option key={t} value={t}>{t}</option>
        ))}
      </Select>
    </div>
  );
}

function AttendeesFilter() {
  const { filterOption, updateFilter } = useBookingFilter();

  return (
    <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
      <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>참석 인원</Text>
      <input
        type="number"
        min={1}
        value={filterOption.attendees}
        onChange={e => updateFilter({ attendees: String(Math.max(1, Number(e.target.value))) })}
        aria-label="참석 인원"
        css={inputStyle}
      />
    </div>
  );
}

function FloorFilter() {
  const { filterOption, updateFilter } = useBookingFilter();
  const { data: rooms = [] } = useQuery(roomsQueryOptions());
  const floors = [...new Set(rooms.map((r: Room) => r.floor))].sort((a, b) => a - b);

  return (
    <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
      <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>선호 층</Text>
      <Select
        value={filterOption.preferredFloor}
        onChange={e => updateFilter({ preferredFloor: e.target.value })}
        aria-label="선호 층"
      >
        <option value="">전체</option>
        {floors.map((f: number) => (
          <option key={f} value={String(f)}>{f}층</option>
        ))}
      </Select>
    </div>
  );
}

function EquipmentFilter() {
  const { filterOption, updateFilter } = useBookingFilter();
  const { equipment } = filterOption;

  return (
    <div>
      <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>필요 장비</Text>
      <Spacing size={8} />
      <div css={css`display: flex; gap: 8px; flex-wrap: wrap;`}>
        {ALL_EQUIPMENT.map(eq => {
          const selected = equipment.includes(eq);
          return (
            <EquipmentChip
              key={eq}
              equipment={eq}
              selected={selected}
              onClick={() => {
                const next = selected ? equipment.filter(e => e !== eq) : [...equipment, eq];
                updateFilter({ equipment: next });
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

function EquipmentChip({ equipment, selected, onClick }: {
  equipment: Equipment;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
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

function ValidationError() {
  const { filterOption } = useBookingFilter();
  const { startTime, endTime, attendees } = filterOption;

  const hasTimeInputs = startTime !== '' && endTime !== '';
  if (!hasTimeInputs) return null;

  let message: string | null = null;
  if (endTime <= startTime) {
    message = '종료 시간은 시작 시간보다 늦어야 합니다.';
  } else if (Number(attendees) < 1) {
    message = '참석 인원은 1명 이상이어야 합니다.';
  }

  if (!message) return null;

  return (
    <div css={css`padding: 0 24px;`}>
      <Spacing size={8} />
      <span css={css`color: ${colors.red500}; font-size: 14px;`} role="alert">{message}</span>
    </div>
  );
}

const inputStyle = css`
  box-sizing: border-box; font-size: 16px; font-weight: 500; line-height: 1.5; height: 48px;
  background-color: ${colors.grey50}; border-radius: 12px; color: ${colors.grey800};
  width: 100%; border: 1px solid ${colors.grey200}; padding: 0 16px; outline: none;
  transition: border-color 0.15s; &:focus { border-color: ${colors.blue500}; }
`;
