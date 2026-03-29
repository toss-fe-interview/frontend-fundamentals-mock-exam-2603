import { css } from '@emotion/react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '_tosslib/components';

export function BookingButton() {
  const navigate = useNavigate();
  const { search } = useLocation();

  return (
    <div css={css`padding: 0 24px;`}>
      <Button display="full" onClick={() => navigate(`/booking${search}`)}>
        예약하기
      </Button>
    </div>
  );
}
