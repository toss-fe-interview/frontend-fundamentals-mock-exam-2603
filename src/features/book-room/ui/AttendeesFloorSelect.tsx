import { css } from '@emotion/react';
import { Text, Select } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';

interface AttendeesFloorSelectProps {
  attendees: number;
  preferredFloor: number | null;
  floors: number[];
  onAttendeesChange: (count: number) => void;
  onFloorChange: (floor: number | null) => void;
}

export function AttendeesFloorSelect({
  attendees,
  preferredFloor,
  floors,
  onAttendeesChange,
  onFloorChange,
}: AttendeesFloorSelectProps) {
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
          참석 인원
        </Text>
        <input
          type="number"
          min={1}
          value={attendees}
          onChange={e => onAttendeesChange(Math.max(1, Number(e.target.value)))}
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
          value={preferredFloor ?? ''}
          onChange={e => {
            const val = e.target.value;
            onFloorChange(val === '' ? null : Number(val));
          }}
          aria-label="선호 층"
        >
          <option value="">전체</option>
          {floors.map(f => (
            <option key={f} value={f}>
              {f}층
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
