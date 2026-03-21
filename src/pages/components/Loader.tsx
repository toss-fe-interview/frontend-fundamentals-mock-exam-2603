import { css } from '@emotion/react';
import { Lottie } from '_tosslib/components';

export function Loader() {
  return (
    <div css={css`display: flex; justify-content: center; align-items: center; height: 400px;`}>
      <Lottie
        src="https://static.toss.im/lotties/dashboard/dashboard_bubble_loading.json"
        css={css`width: 50px; height: 50px;`}
      />
    </div>
  );
}
