import { css } from '@emotion/react';
import { Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { HOUR_LABELS, TOTAL_MINUTES } from 'constants/index';
import { timeToMinutes } from 'utils/time';

export function TimelineHeader() {
  return (
    <div css={headerStyle}>
      <div css={roomLabelColStyle} />
      <div css={barContainerStyle}>
        {HOUR_LABELS.map(t => {
          const left = (timeToMinutes(t) / TOTAL_MINUTES) * 100;

          return (
            <Text key={t} typography="t7" fontWeight="regular" color={colors.grey400} css={hourLabelStyle(left)}>
              {t.slice(0, 2)}
            </Text>
          );
        })}
      </div>
    </div>
  );
}

const headerStyle = css`
  display: flex;
  align-items: flex-end;
  margin-bottom: 8px;
`;

export const roomLabelColStyle = css`
  width: 80px;
  flex-shrink: 0;
  padding-right: 8px;
`;

const barContainerStyle = css`
  flex: 1;
  position: relative;
  height: 18px;
`;

const hourLabelStyle = (left: number) => css`
  position: absolute;
  left: ${left}%;
  transform: translateX(-50%);
  font-size: 10px;
  letter-spacing: -0.3px;
`;
