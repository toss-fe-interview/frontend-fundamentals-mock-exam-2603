import { css } from '@emotion/react';
import { useEffect } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useSearchParams } from 'react-router-dom';
import { Spacing, Text, Select } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { TIME_SLOTS } from 'constants/index';
import { useRooms } from 'hooks/queries';
import type { FilterValues } from '../../types';
import { parseFilterParams } from '../../utils/parseFilterParams';
import { EquipmentSelector } from './EquipmentSelector';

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

function toSearchParams(values: FilterValues): Record<string, string> {
  const params: Record<string, string> = {};
  if (values.date) params.date = values.date;
  if (values.startTime) params.startTime = values.startTime;
  if (values.endTime) params.endTime = values.endTime;
  if (values.attendees > 1) params.attendees = String(values.attendees);
  if (values.equipment.length > 0) params.equipment = values.equipment.join(',');
  if (values.preferredFloor !== null) params.floor = String(values.preferredFloor);
  return params;
}

export function BookingFilterForm({ onFilterChange }: BookingFilterFormProps) {
  const [, setSearchParams] = useSearchParams();
  const { data: rooms = [] } = useRooms();

  const floors = [...new Set(rooms.map((r: { floor: number }) => r.floor))].sort(
    (a: number, b: number) => a - b
  );

  const { control } = useForm<FilterValues>({
    defaultValues: parseFilterParams(),
  });

  const values = useWatch({ control });

  // URL 동기화 + 부모 알림
  useEffect(() => {
    const current = values as FilterValues;
    setSearchParams(toSearchParams(current), { replace: true });
    onFilterChange({ ...current, isComplete: computeIsComplete(current) });
  }, [values, onFilterChange, setSearchParams]);

  // 입력 검증 (UI 표시용)
  const hasTimeInputs = values.startTime !== '' && values.endTime !== '';
  let validationError: string | null = null;
  if (hasTimeInputs) {
    if ((values.endTime ?? '') <= (values.startTime ?? '')) {
      validationError = '종료 시간은 시작 시간보다 늦어야 합니다.';
    } else if ((values.attendees ?? 0) < 1) {
      validationError = '참석 인원은 1명 이상이어야 합니다.';
    }
  }

  return (
    <>
      {/* 날짜 */}
      <div css={formGroupStyle}>
        <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
          날짜
        </Text>
        <Controller
          name="date"
          control={control}
          render={({ field }) => (
            <input
              type="date"
              {...field}
              min={parseFilterParams().date}
              aria-label="날짜"
              css={dateInputStyle}
            />
          )}
        />
      </div>
      <Spacing size={14} />

      {/* 시간 */}
      <div css={formRowStyle}>
        <div css={formColStyle}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
            시작 시간
          </Text>
          <Controller
            name="startTime"
            control={control}
            render={({ field }) => (
              <Select {...field} aria-label="시작 시간">
                <option value="">선택</option>
                {TIME_SLOTS.slice(0, -1).map(t => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            )}
          />
        </div>
        <div css={formColStyle}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
            종료 시간
          </Text>
          <Controller
            name="endTime"
            control={control}
            render={({ field }) => (
              <Select {...field} aria-label="종료 시간">
                <option value="">선택</option>
                {TIME_SLOTS.slice(1).map(t => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            )}
          />
        </div>
      </div>
      <Spacing size={14} />

      {/* 참석 인원 + 선호 층 */}
      <div css={formRowStyle}>
        <div css={formColStyle}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
            참석 인원
          </Text>
          <Controller
            name="attendees"
            control={control}
            render={({ field }) => (
              <input
                type="number"
                min={1}
                value={field.value}
                onChange={e => field.onChange(Math.max(1, Number(e.target.value)))}
                aria-label="참석 인원"
                css={numberInputStyle}
              />
            )}
          />
        </div>
        <div css={formColStyle}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
            선호 층
          </Text>
          <Controller
            name="preferredFloor"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value ?? ''}
                onChange={e => {
                  field.onChange(e.target.value === '' ? null : Number(e.target.value));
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
            )}
          />
        </div>
      </div>
      <Spacing size={14} />

      {/* 장비 */}
      <div>
        <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
          필요 장비
        </Text>
        <Spacing size={8} />
        <Controller
          name="equipment"
          control={control}
          render={({ field }) => (
            <EquipmentSelector selected={field.value} onChange={field.onChange} />
          )}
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
