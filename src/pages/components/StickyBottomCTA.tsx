import { ReactNode } from 'react';
import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';

interface Props {
  children: ReactNode;
}

export function StickyBottomCTA({ children }: Props) {
  return (
    <div css={css`
      position: sticky; bottom: 0;
      padding: 12px 24px 18px;
      background: linear-gradient(transparent, ${colors.white} 12px);
    `}>
      {children}
    </div>
  );
}
