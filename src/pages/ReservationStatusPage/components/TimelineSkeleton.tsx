import { css, keyframes } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';
import { roomLabelColStyle } from './TimelineHeader';

export function TimelineSkeleton() {
  return (
    <div css={boxStyle}>
      {/* header placeholder */}
      <div css={headerStyle}>
        <div css={roomLabelColStyle} />
        <div css={headerBarStyle} />
      </div>

      {/* 3 room rows */}
      {[0, 1, 2, 3, 4].map(i => (
        <div key={i} css={rowStyle}>
          <div css={[roomLabelColStyle, labelPulseStyle]} />
          <div css={barPulseStyle} />
        </div>
      ))}
    </div>
  );
}

const pulse = keyframes`
  0%, 100% { opacity: 0.4; }
  50% { opacity: 1; }
`;

const boxStyle = css`
  background: ${colors.grey50};
  border-radius: 14px;
  padding: 16px;
`;

const headerStyle = css`
  display: flex;
  align-items: flex-end;
  margin-bottom: 8px;
  gap: 8px;
`;

const headerBarStyle = css`
  flex: 1;
  height: 18px;
  background: ${colors.grey200};
  border-radius: 4px;
  animation: ${pulse} 1.5s ease-in-out infinite;
`;

const rowStyle = css`
  display: flex;
  align-items: center;
  height: 40px;
  gap: 8px;
`;

const labelPulseStyle = css`
  height: 14px;
  background: ${colors.grey200};
  border-radius: 4px;
  animation: ${pulse} 1.5s ease-in-out infinite;
`;

const barPulseStyle = css`
  flex: 1;
  height: 24px;
  background: ${colors.grey200};
  border-radius: 4px;
  animation: ${pulse} 1.5s ease-in-out infinite;
`;
