import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';
import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
};

export function PageLayout({ children }: Props) {
  return (
    <div
      css={css`
        min-height: 100vh;
        background: ${colors.white};
      `}
    >
      {children}
    </div>
  );
}
