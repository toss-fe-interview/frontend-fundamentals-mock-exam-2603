import { colors } from '_tosslib/constants/colors';
import { css } from '@emotion/react';
import { InputHTMLAttributes } from 'react';

interface ChipOptionProps extends InputHTMLAttributes<HTMLInputElement> {}

export function ChipOption({ checked, children, ...props }: ChipOptionProps) {
  return (
    <label
      css={css`
        display: inline-flex;
        padding: 8px 16px;
        border-radius: 20px;
        border: 1px solid ${checked ? colors.blue500 : colors.grey200};
        background: ${checked ? colors.blue50 : colors.grey50};
        color: ${checked ? colors.blue600 : colors.grey700};
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.15s;
        &:hover {
          border-color: ${checked ? colors.blue500 : colors.grey400};
        }
      `}
    >
      <input
        {...props}
        type="checkbox"
        checked={checked}
        css={css`
          position: absolute;
          width: 1px;
          height: 1px;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          border: 0;
        `}
      />
      {children}
    </label>
  );
}
