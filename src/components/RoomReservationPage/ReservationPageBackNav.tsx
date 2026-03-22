import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';

type Props = {
  onBack: () => void;
};

export function ReservationPageBackNav({ onBack }: Props) {
  return (
    <div
      css={css`
        padding: 12px 24px 0;
      `}
    >
      <button
        type="button"
        onClick={onBack}
        aria-label="뒤로가기"
        css={css`
          background: none;
          border: none;
          padding: 0;
          cursor: pointer;
          font-size: 14px;
          color: ${colors.grey600};
          &:hover {
            color: ${colors.grey900};
          }
        `}
      >
        ← 예약 현황으로
      </button>
    </div>
  );
}
