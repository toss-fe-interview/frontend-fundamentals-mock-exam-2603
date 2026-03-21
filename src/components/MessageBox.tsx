import { css } from '@emotion/react';
import { Spacing, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { zIndex } from '@/components/_styles/z-index';

const colorMap = {
  error: {
    background: colors.red50,
    color: colors.red500,
  },
  success: {
    background: colors.blue50,
    color: colors.blue600,
  },
};

export function MessageBox({ children, type }: { children: React.ReactNode; type: 'error' | 'success' }) {
  const { background, color } = colorMap[type];
  // TODO: disappear timeout

  return (
    <div
      css={css`
        position: fixed;
        top: 0;
        left: 50%;
        transform: translateX(-50%);
        padding: 0 24px;
        z-index: ${zIndex.toast};
      `}
    >
      <Spacing size={12} />
      <div
        css={css`
          padding: 10px 14px;
          border-radius: 10px;
          background: ${background};
          display: flex;
          align-items: center;
          gap: 8px;
        `}
      >
        <Text typography="t7" fontWeight="medium" color={color}>
          {children}
        </Text>
      </div>
    </div>
  );
}
