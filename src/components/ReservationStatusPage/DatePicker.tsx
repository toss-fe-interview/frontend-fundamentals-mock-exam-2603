import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';

type Props = {
  value: string;
  min: string;
  onChange: (nextDate: string) => void;
};

export function DatePicker({ value, min, onChange }: Props) {
  return (
    <div css={css`display: flex; flex-direction: column; gap: 6px;`}>
      <input
        type="date"
        value={value}
        min={min}
        onChange={(event) => onChange(event.target.value)}
        aria-label="날짜"
        css={css`
          box-sizing: border-box; font-size: 16px; font-weight: 500; line-height: 1.5; height: 48px;
          background-color: ${colors.grey50}; border-radius: 12px; color: ${colors.grey800};
          width: 100%; border: 1px solid ${colors.grey200}; padding: 0 16px; outline: none;
          transition: border-color 0.15s; &:focus { border-color: ${colors.blue500}; }
        `}
      />
    </div>
  );
}
