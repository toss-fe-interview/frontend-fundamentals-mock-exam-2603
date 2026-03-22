import { css, keyframes } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';

export function MyReservationListSkeleton() {
  return (
    <div css={listStyle}>
      {[0, 1, 2].map(i => (
        <div key={i} css={cardStyle}>
          <div css={contentStyle}>
            <div css={topLineStyle} />
            <div css={bottomLineStyle} />
          </div>
          <div css={buttonStyle} />
        </div>
      ))}
    </div>
  );
}

const pulse = keyframes`
  0%, 100% { opacity: 0.4; }
  50% { opacity: 1; }
`;

const listStyle = css`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const cardStyle = css`
  padding: 14px 16px;
  border-radius: 14px;
  background: ${colors.grey50};
  border: 1px solid ${colors.grey200};
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const contentStyle = css`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const topLineStyle = css`
  width: 80px;
  height: 14px;
  background: ${colors.grey200};
  border-radius: 4px;
  animation: ${pulse} 1.5s ease-in-out infinite;
`;

const bottomLineStyle = css`
  width: 200px;
  height: 12px;
  background: ${colors.grey200};
  border-radius: 4px;
  animation: ${pulse} 1.5s ease-in-out infinite;
`;

const buttonStyle = css`
  width: 48px;
  height: 32px;
  background: ${colors.grey200};
  border-radius: 8px;
  animation: ${pulse} 1.5s ease-in-out infinite;
`;
