import styled from '@emotion/styled';
import { type ReservationStatusTimeTableViewModelParams, useReservationStatusTimeTableViewModel } from './_view-model';
import { Text } from '_tosslib/components';
import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';
import { TimeBlock } from './TimeBlock';

export function ReservationStatusTimeTable(params: ReservationStatusTimeTableViewModelParams) {
  const { timeLabels, timelines } = useReservationStatusTimeTableViewModel(params);
  // TODO: styled 분리
  return (
    <div
      css={css`
        background: ${colors.grey50};
        border-radius: 14px;
        padding: 16px;
      `}
    >
      {/* 시간 헤더 */}
      <div
        css={css`
          display: flex;
          align-items: flex-end;
          margin-bottom: 8px;
        `}
      >
        <div
          css={css`
            width: 80px;
            flex-shrink: 0;
            padding-right: 8px;
          `}
        ></div>
        <div
          css={css`
            flex: 1;
            position: relative;
            height: 18px;
          `}
        >
          {timeLabels.map(label => (
            <Text
              key={label.label}
              typography="t7"
              fontWeight="regular"
              color={colors.grey400}
              css={css`
                position: absolute;
                left: ${label.xPos}%;
                transform: translateX(-50%);
                font-size: 10px;
                letter-spacing: -0.3px;
              `}
            >
              {label.label}
            </Text>
          ))}
        </div>
      </div>
      {/* 회의실별 타임라인 */}
      {timelines.map((timeline, index) => (
        <div
          key={timeline.id}
          css={css`
            display: flex;
            align-items: center;
            height: 32px;
            ${index > 0 ? 'margin-top: 4px;' : ''}
          `}
        >
          <div
            css={css`
              width: 80px;
              flex-shrink: 0;
              padding-right: 8px;
            `}
          >
            <Text typography="t7" fontWeight="medium" color={colors.grey700}>
              {timeline.roomName}
            </Text>
          </div>
          <div
            css={css`
              flex: 1;
              height: 24px;
              background: ${colors.white};
              border-radius: 6px;
              position: relative;
              overflow: visible;
            `}
          >
            {timeline.timeBlocks.map(timeBlock => (
              <TimeBlock key={timeBlock.id} {...timeBlock} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
