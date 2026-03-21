import { colors } from '_tosslib/constants/colors';
import { css, SerializedStyles } from '@emotion/react';
import { ButtonHTMLAttributes } from 'react';

interface TextButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  extraCss?: SerializedStyles;
}
export function TextButton({ children, extraCss, ...props }: TextButtonProps) {
  return (
    <button
      type="button"
      {...props}
      css={css`
        background: none;
        border: none;
        padding: 0;
        cursor: pointer;
        font-size: 14px;
        color: ${colors.grey600};
        &:hover {
          color: ${colors.grey900};
        }
        &:disabled {
          color: ${colors.grey400};
          cursor: not-allowed;
        }
      `}
    >
      {children}
    </button>
  );
}
