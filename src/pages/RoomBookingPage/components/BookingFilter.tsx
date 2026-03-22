import { css } from '@emotion/react';
import { Spacing, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { useQuery } from '@tanstack/react-query';
import { ALL_EQUIPMENT, EQUIPMENT_LABELS } from 'constants/equipment';
import { TIME_SLOTS } from 'constants/time';
import { formatDate } from 'utils/format';
import { roomQuery } from 'queries/room.query';
import { InputField } from 'components/InputField';
import { ToggleGroup } from 'components/ToggleGroup';
import type { BookingFilters } from '../hooks/useBookingFilters';

const TODAY = formatDate(new Date());

interface Props {
  title: string;
  filters: BookingFilters;
  onFilterChange: (filters: Partial<BookingFilters>) => void;
}

export function BookingFilter({ title, filters, onFilterChange }: Props) {
  const { data: rooms = [] } = useQuery(roomQuery.list());

  const floors = [...new Set(rooms.map(room => room.floor))].sort((floorA, floorB) => floorA - floorB);

  const validationError = getValidationError(filters);

  return (
    <div
      css={css`
        padding: 0 24px;
      `}
    >
      <Text typography="t5" fontWeight="bold" color={colors.grey900}>
        {title}
      </Text>
      <Spacing size={16} />

      <InputField.Date
        label="날짜"
        aria-label="날짜"
        value={filters.date}
        min={TODAY}
        onValueChange={date => onFilterChange({ date })}
      />
      <Spacing size={14} />

      <div
        css={css`
          display: flex;
          gap: 12px;
        `}
      >
        <InputField.Select
          label="시작 시간"
          aria-label="시작 시간"
          value={filters.startTime}
          onValueChange={startTime => onFilterChange({ startTime })}
        >
          <option value="">선택</option>
          {TIME_SLOTS.slice(0, -1).map(timeSlot => (
            <option key={timeSlot} value={timeSlot}>
              {timeSlot}
            </option>
          ))}
        </InputField.Select>
        <InputField.Select
          label="종료 시간"
          value={filters.endTime}
          aria-label="종료 시간"
          onValueChange={endTime => onFilterChange({ endTime })}
        >
          <option value="">선택</option>
          {TIME_SLOTS.slice(1).map(timeSlot => (
            <option key={timeSlot} value={timeSlot}>
              {timeSlot}
            </option>
          ))}
        </InputField.Select>
      </div>
      <Spacing size={14} />

      <div
        css={css`
          display: flex;
          gap: 12px;
        `}
      >
        <InputField.Number
          label="참석 인원"
          aria-label="참석 인원"
          value={filters.attendees}
          onValueChange={attendees => onFilterChange({ attendees: Math.max(1, attendees) })}
          min={1}
        />
        <InputField.Select
          label="선호 층"
          aria-label="선호 층"
          value={filters.floor ?? ''}
          onValueChange={value => onFilterChange({ floor: value === '' ? null : Number(value) })}
        >
          <option value="">전체</option>
          {floors.map(floor => (
            <option key={floor} value={floor}>
              {floor}층
            </option>
          ))}
        </InputField.Select>
      </div>
      <Spacing size={14} />

      <ToggleGroup
        label="필요 장비"
        options={ALL_EQUIPMENT.map(item => ({ value: item, label: EQUIPMENT_LABELS[item] }))}
        selected={filters.equipment}
        onChange={equipment => onFilterChange({ equipment })}
      />

      {validationError != null && (
        <>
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
        </>
      )}
    </div>
  );
}

function getValidationError(filters: BookingFilters): string | null {
  const hasTimeInputs = filters.startTime !== '' && filters.endTime !== '';
  if (!hasTimeInputs) return null;

  if (filters.endTime <= filters.startTime) {
    return '종료 시간은 시작 시간보다 늦어야 합니다.';
  }
  if (filters.attendees < 1) {
    return '참석 인원은 1명 이상이어야 합니다.';
  }
  return null;
}
