import { css } from '@emotion/react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import qs from 'qs';
import { Spacing, Text, Select } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { getRooms } from 'pages/remotes';
import type { Equipment } from '_tosslib/server/types';

export const EQUIPMENT_LABELS: Record<string, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

export const ALL_EQUIPMENT: Equipment[] = ['tv', 'whiteboard', 'video', 'speaker'];

export const TIME_SLOTS: string[] = [];
for (let h = 9; h <= 20; h++) {
  TIME_SLOTS.push(`${String(h).padStart(2, '0')}:00`);
  if (h < 20) {
    TIME_SLOTS.push(`${String(h).padStart(2, '0')}:30`);
  }
}

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const isEquipment = (value: unknown): value is Equipment =>
  typeof value === 'string' && (['tv', 'whiteboard', 'video', 'speaker'] as string[]).includes(value);

interface FilterPanelProps {
  onFilterChange?: () => void;
}

export function FilterPanel({ onFilterChange }: FilterPanelProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: rooms = [] } = useQuery(['rooms'], getRooms);

  const parsed = qs.parse(searchParams.toString(), { comma: true });

  const date = typeof parsed.date === 'string' && parsed.date ? parsed.date : formatDate(new Date());
  const startTime = typeof parsed.startTime === 'string' ? parsed.startTime : '';
  const endTime = typeof parsed.endTime === 'string' ? parsed.endTime : '';
  const attendees = Math.max(1, typeof parsed.attendees === 'string' && parsed.attendees ? Number(parsed.attendees) : 1);

  const rawEquipment = parsed.equipment;
  const equipment = Array.isArray(rawEquipment)
    ? rawEquipment.filter(isEquipment)
    : typeof rawEquipment === 'string' && rawEquipment
    ? [rawEquipment].filter(isEquipment)
    : [];

  const preferredFloor =
    typeof parsed.floor === 'string' && parsed.floor ? Number(parsed.floor) : null;

  const floors = [...new Set(rooms.map(r => r.floor))].sort((a, b) => a - b);

  const updateFilter = (updates: Record<string, string | number | string[] | null | undefined>) => {
    const current = qs.parse(searchParams.toString(), { comma: true });
    const merged = { ...current, ...updates };

    const clean: Record<string, string | string[]> = {};
    for (const [key, value] of Object.entries(merged)) {
      if (value == null) continue;
      if (Array.isArray(value)) {
        if (value.length > 0) clean[key] = value as string[];
      } else if (value !== '') {
        clean[key] = String(value);
      }
    }

    setSearchParams(qs.stringify(clean, { arrayFormat: 'comma', encode: false }), { replace: true });
    onFilterChange?.();
  };

  let validationError: string | null = null;
  const hasTimeInputs = startTime !== '' && endTime !== '';
  if (hasTimeInputs) {
    if (endTime <= startTime) {
      validationError = '종료 시간은 시작 시간보다 늦어야 합니다.';
    } else if (attendees < 1) {
      validationError = '참석 인원은 1명 이상이어야 합니다.';
    }
  }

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
            value={date}
            min={formatDate(new Date())}
            onChange={e => updateFilter({ date: e.target.value })}
            aria-label="날짜"
            css={css`
              box-sizing: border-box; font-size: 16px; font-weight: 500; line-height: 1.5; height: 48px;
              background-color: ${colors.grey50}; border-radius: 12px; color: ${colors.grey800};
              width: 100%; border: 1px solid ${colors.grey200}; padding: 0 16px; outline: none;
              transition: border-color 0.15s; &:focus { border-color: ${colors.blue500}; }
            `}
          />
        </div>
        <Spacing size={14} />

        {/* 시간 */}
        <div css={css`display: flex; gap: 12px;`}>
          <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>시작 시간</Text>
            <Select
              value={startTime}
              onChange={e => updateFilter({ startTime: e.target.value })}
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
              onChange={e => updateFilter({ endTime: e.target.value })}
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

        {/* 참석 인원 + 선호 층 */}
        <div css={css`display: flex; gap: 12px;`}>
          <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>참석 인원</Text>
            <input
              type="number"
              min={1}
              value={attendees}
              onChange={e => updateFilter({ attendees: Math.max(1, Number(e.target.value)) })}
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
              onChange={e => {
                const val = e.target.value;
                updateFilter({ floor: val === '' ? null : Number(val) });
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
            {ALL_EQUIPMENT.map(eq => {
              const selected = equipment.includes(eq);
              return (
                <button
                  key={eq}
                  type="button"
                  onClick={() => {
                    const next = selected ? equipment.filter(e => e !== eq) : [...equipment, eq];
                    updateFilter({ equipment: next.length > 0 ? next : null });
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
