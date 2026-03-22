import { css } from '@emotion/react';
import { Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { timeToMinutes } from 'pages/ReservationStatusPage/utils/timeToMinutes';
import { TIMELINE_START, TOTAL_MINUTES } from 'pages/ReservationStatusPage/constants';


const TIME_SLOTS: string[] = [];
for (let h = 9; h <= 20; h++) {
  TIME_SLOTS.push(`${String(h).padStart(2, '0')}:00`);
  if (h < 20) {
    TIME_SLOTS.push(`${String(h).padStart(2, '0')}:30`);
  }
}

const HOUR_LABELS = TIME_SLOTS.filter(t => t.endsWith(':00'));

export const TimeLineHeader = () => {
  return (
    <div css={css`display: flex; align-items: flex-end; margin-bottom: 8px;`}>
      <div css={css`width: 80px; flex-shrink: 0; padding-right: 8px;`} />
      <div css={css`flex: 1; position: relative; height: 18px;`}>
        {HOUR_LABELS.map(t => {
          const left = (timeToMinutes(t, TIMELINE_START) / TOTAL_MINUTES) * 100;
          return (
            <Text
              key={t}
              typography="t7"
              fontWeight="regular"
              color={colors.grey400}
              css={css`
                      position: absolute; left: ${left}%; transform: translateX(-50%);
                      font-size: 10px; letter-spacing: -0.3px;
                    `}
            >
              {t.slice(0, 2)}
            </Text>
          );
        })}
      </div>
    </div>
  )
}