import { css } from '@emotion/react';
import { Text, Select } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { TIME_SLOTS } from 'shared/constants/reservation';

interface TimeRangeSelectProps {
  startTime: string;
  endTime: string;
  onStartTimeChange: (time: string) => void;
  onEndTimeChange: (time: string) => void;
}

export function TimeRangeSelect({ startTime, endTime, onStartTimeChange, onEndTimeChange }: TimeRangeSelectProps) {
  return (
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
        <Select value={startTime} onChange={e => onStartTimeChange(e.target.value)} aria-label="시작 시간">
          <option value="">선택</option>
          {TIME_SLOTS.slice(0, -1).map(t => (
            <option key={t} value={t}>
              {t}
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
        <Select value={endTime} onChange={e => onEndTimeChange(e.target.value)} aria-label="종료 시간">
          <option value="">선택</option>
          {TIME_SLOTS.slice(1).map(t => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
