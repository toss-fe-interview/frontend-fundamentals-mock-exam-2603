import { css } from '@emotion/react';
import { Border, Spacing, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';

interface DateSelectProps {
  value: string;
  min: string;
  onChange: (value: string) => void;
}

export function DateSelect({ value, min, onChange }: DateSelectProps) {
  return (
    <>
      {/* 날짜 선택 */}
      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          날짜 선택
        </Text>
        <Spacing size={16} />
        <div
          css={css`
            display: flex;
            flex-direction: column;
            gap: 6px;
          `}
        >
          <input
            type="date"
            value={value}
            min={min}
            onChange={event => onChange(event.target.value)}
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
      </div>
      {/* 날짜 선택 끝 */}

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />
    </>
  );
}
