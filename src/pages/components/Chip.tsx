import { css } from '@emotion/react';
import type { ReactNode } from 'react';
import { colors } from '_tosslib/constants/colors';

interface ChipProps {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  'aria-label'?: string;
}

export function Chip({ selected, onClick, children, ...props }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      css={css`
        padding: 8px 16px;
        border-radius: 20px;
        border: 1px solid ${selected ? colors.blue500 : colors.grey200};
        background: ${selected ? colors.blue50 : colors.grey50};
        color: ${selected ? colors.blue600 : colors.grey700};
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.15s;
        &:hover {
          border-color: ${selected ? colors.blue500 : colors.grey400};
        }
      `}
      {...props}
    >
      {children}
    </button>
  );
}
