import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';
import * as Top from '_tosslib/components/Top';
import { Border, Spacing } from '_tosslib/components';
import { useNavigateMessageRead } from '@/hooks';
import { MessageBox } from '@/components';

// TODO: 위치가 애매할 경우 app으로 정의 (ToastMessage 등 조합 컴포넌트)
export function Layout({ children }: { children: React.ReactNode }) {
  const { message } = useNavigateMessageRead();
  return (
    <>
      {message && <MessageBox type={message.type}>{message.text}</MessageBox>}
      <div
        css={css`
          background: ${colors.white};
          padding-bottom: 40px;
        `}
      >
        {children}
      </div>
    </>
  );
}

Layout.Header = Header;
Layout.Content = Content;
Layout.Divider = Divider;

function Header({ children }: { children: React.ReactNode }) {
  return (
    <Top.Top03
      css={css`
        padding: 24px 24px 0;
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
