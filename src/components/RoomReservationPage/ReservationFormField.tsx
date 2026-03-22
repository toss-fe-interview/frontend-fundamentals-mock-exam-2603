import { css } from '@emotion/react';
import type { ReactNode } from 'react';

type Props = {
  title: ReactNode;
  content: ReactNode;
  /** 라벨과 본문 사이 간격(px), 기본 6 */
  gap?: number;
  /** 가로 행 안에서 남는 너비를 채울 때 (예: 1) */
  flex?: number;
};

/** 상단 라벨과 하단 컨트롤을 세로로 묶는 폼 필드 레이아웃 */
export function ReservationFormField({ title, content, gap = 6, flex: flexGrow }: Props) {
  return (
    <div
      css={css`
        display: flex;
        flex-direction: column;
        gap: ${gap}px;
        ${flexGrow !== undefined ? `flex: ${flexGrow};` : ''}
      `}
    >
      {title}
      {content}
    </div>
  );
}
