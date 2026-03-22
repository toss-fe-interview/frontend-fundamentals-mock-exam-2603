import { ComponentProps } from 'react';
import { Button } from '_tosslib/components';
import { GlobalPortal } from '../GlobalPortal';
import { css } from '@emotion/react';

type Props = ComponentProps<typeof Button>;

export function FixedBottomCTA(props: Props) {
  return (
    <GlobalPortal.Consumer>
      <div
        css={css`
          position: fixed;
          left: 0;
          bottom: 0;
          width: 100%;
          background: linear-gradient(transparent, white 20%);
          padding-top: 16px;
        `}
      >
        <div
          css={css`
            padding: 0 20px 18px;
          `}
        >
          <Button {...props} />
        </div>
      </div>
    </GlobalPortal.Consumer>
  );
}
