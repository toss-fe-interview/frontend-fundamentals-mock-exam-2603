import { css } from '@emotion/react';
import { Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { timeToMinutes } from './index';

interface TimelineHeaderProps {
  hourLabels: string[];
  totalMinutes: number;
}

/**
 * 타임라인 상단의 시간 헤더 (09, 10, 11... 20시 표시)
 */
export function TimelineHeader({ hourLabels, totalMinutes }: TimelineHeaderProps) {
  return (
    <div
      css={css`
        display: flex;
        align-items: flex-end;
        margin-bottom: 8px;
      `}
    >
      {/* 왼쪽 여백 (회의실 이름 영역) */}
      <div
        css={css`
          width: 80px;
          flex-shrink: 0;
          padding-right: 8px;
        `}
      />

      {/* 시간 라벨 영역 */}
      <div
        css={css`
          flex: 1;
          position: relative;
          height: 18px;
        `}
      >
        {hourLabels.map(time => {
          const left = (timeToMinutes(time) / totalMinutes) * 100;
          return (
            <Text
              key={time}
              typography="t7"
              fontWeight="regular"
              color={colors.grey400}
              css={css`
                position: absolute;
                left: ${left}%;
                transform: translateX(-50%);
                font-size: 10px;
                letter-spacing: -0.3px;
              `}
            >
              {time.slice(0, 2)}
            </Text>
          );
        })}
      </div>
    </div>
  );
}
