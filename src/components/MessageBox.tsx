import { css } from '@emotion/react';
import { Spacing, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';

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
  return (
    <div
      css={css`
        padding: 0 24px;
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
