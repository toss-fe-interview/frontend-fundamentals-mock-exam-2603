import { css } from '@emotion/react';
import { Button } from '_tosslib/components';

type Props = {
  onClick: () => void;
};

export function ReservationEntryButton({ onClick }: Props) {
  return (
    <div css={css`padding: 0 24px;`}>
      <Button display="full" onClick={onClick}>
        예약하기
      </Button>
    </div>
  );
}
