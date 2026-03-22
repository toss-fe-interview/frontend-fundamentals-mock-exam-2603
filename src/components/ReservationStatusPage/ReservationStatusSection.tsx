import { css } from '@emotion/react';
import type { ReactNode } from 'react';
import { Spacing } from '_tosslib/components';

type Props = {
  title: ReactNode;
  content: ReactNode;
};

/** 예약 현황 섹션 레이아웃 */
export function ReservationStatusSection({ title, content }: Props) {
  return (
    <div
      css={css`
        padding: 0 24px;
      `}
    >
      {title}
      <Spacing size={16} />
      {content}
    </div>
  );
}
