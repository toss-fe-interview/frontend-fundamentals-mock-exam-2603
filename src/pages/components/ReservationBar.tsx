import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';
import { Text } from '_tosslib/components';
import { EQUIPMENT_LABEL, TOTAL_MINUTES } from 'constants/reservations';
import { Reservation } from 'types/reservations';
import { timeToMinutes } from 'utils/dates';

export const ReservationBar = ({
  reservation,
  isActive,
  onToggle,
}: {
  reservation: Reservation;
  isActive: boolean;
  onToggle: () => void;
}) => {
  const left = (timeToMinutes(reservation.start) / TOTAL_MINUTES) * 100;
  const width = ((timeToMinutes(reservation.end) - timeToMinutes(reservation.start)) / TOTAL_MINUTES) * 100;

  return (
    <div
      css={css`
        position: absolute;
        left: ${left}%;
        width: ${width}%;
        height: 100%;
        padding: 2px 0; /* 트랙 위아래로 살짝 여백 */
        z-index: ${isActive ? 10 : 1};
      `}
    >
      {/* 실제 클릭 가능한 바 영역 */}
      <div
        role="button"
        onClick={onToggle}
        css={css`
          width: 100%;
          height: 100%;
          background-color: ${isActive ? colors.blue500 : colors.blue100};
          border: 1px solid ${isActive ? colors.blue600 : colors.blue200};
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
          box-shadow: ${isActive ? '0 4px 12px rgba(0, 100, 255, 0.2)' : 'none'};

          &:hover {
            background-color: ${isActive ? colors.blue600 : colors.blue200};
            transform: scaleY(1.05);
          }
        `}
      />

      {/* 툴팁 (활성화 시 노출) */}
      {isActive && (
        <div
          css={css`
            position: absolute;
            top: calc(100% + 8px);
            left: 50%;
            transform: translateX(-50%);
            background-color: ${colors.grey900};
            color: ${colors.white};
            padding: 12px 16px;
            border-radius: 12px;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
            z-index: 100;
            min-width: 140px;
            pointer-events: none; /* 툴팁이 가려서 클릭 방해하지 않도록 */

            /* 말풍선 꼬리표 */
            &::after {
              content: '';
              position: absolute;
              bottom: 100%;
              left: 50%;
              transform: translateX(-50%);
              border: 6px solid transparent;
              border-bottom-color: ${colors.grey900};
            }
          `}
        >
          <Text typography="t6" fontWeight="bold" color={colors.white}>
            {reservation.start} — {reservation.end}
          </Text>
          <div
            css={css`
              margin-top: 4px;
              display: flex;
              flex-direction: column;
              gap: 2px;
            `}
          >
            <Text typography="t7" color={colors.grey400}>
              참석 {reservation.attendees}명
            </Text>
            {reservation.equipment.length > 0 && (
              <Text
                typography="t7"
                color={colors.blue300}
                css={css`
                  word-break: keep-all;
                `}
              >
                {reservation.equipment.map(e => EQUIPMENT_LABEL[e]).join(', ')}
              </Text>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
