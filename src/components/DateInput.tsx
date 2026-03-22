import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';

interface DateInputProps {
  value: string;
  onChange: (value: string) => void;
  min?: string;
  label?: string;
}

export function DateInput({ value, onChange, min, label = '날짜' }: DateInputProps) {
  return (
    <input
      type="date"
      value={value}
      min={min}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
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
  );
}
