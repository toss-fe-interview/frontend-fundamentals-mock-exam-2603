import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';
import * as Top from '_tosslib/components/Top';
import { Border, Spacing } from '_tosslib/components';
import { NavigateMessage } from '@/app/provider';
import { MessageBox } from '@/components';
import { useEffect, useRef } from 'react';

const DISAPPEAR_TIMEOUT = 3000;

function Layout({ children }: { children: React.ReactNode }) {
  const disappearTimeout = useRef<NodeJS.Timeout | null>(null);
  const { message } = NavigateMessage.ConsumerRead();
  const { updateMessage } = NavigateMessage.ConsumerAction();

  useEffect(() => {
    if (message) {
      disappearTimeout.current = setTimeout(() => updateMessage(null), DISAPPEAR_TIMEOUT);
    }

    return () => {
      if (disappearTimeout.current) clearTimeout(disappearTimeout.current);
    };
  }, [message]);

  return (
    <div
      css={css`
        max-width: 100%;
        width: 100%;
        padding: 0;
        margin: 0;
        min-height: 100vh;
        background: ${colors.greyBackground};
      `}
    >
      <div
        css={css`
          max-width: 480px;
          margin: 0 auto;
          background: ${colors.background};
          min-height: 100vh;
          box-shadow: 0 0 20px rgba(0, 0, 0, 0.04);
        `}
      >
        {message && <MessageBox type={message.type}>{message.text}</MessageBox>}
        <div
          css={css`
            background: ${colors.white};
            padding-bottom: 40px;
          `}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

Layout.Header = Header;
Layout.Content = Content;
Layout.Divider = Divider;
export { Layout };

function Header({ children }: { children: React.ReactNode }) {
  return (
    <Top.Top03
      css={css`
        padding: 24px;
      `}
    >
      {children}
    </Top.Top03>
  );
}

function Content({ children }: { children: React.ReactNode }) {
  return (
    <div
      css={css`
        padding: 0 24px;
      `}
    >
      {children}
    </div>
  );
}

function Divider({ size = 8, marginY = 24 }: { size?: number; marginY?: number }) {
  return (
    <>
      <Spacing size={marginY} />
      <Border size={size} />
      <Spacing size={marginY} />
    </>
  );
}
