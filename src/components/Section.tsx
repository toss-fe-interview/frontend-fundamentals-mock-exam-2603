import { css } from '@emotion/react';
import { Spacing, Text } from '@/_tosslib/components';
import { colors } from '@/_tosslib/constants/colors';

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div
      css={css`
        padding: 0 24px;
      `}
    >
      <Text typography="t5" fontWeight="bold" color={colors.grey900}>
        {title}
      </Text>
      <Spacing size={16} />
      <div
        css={css`
          display: flex;
          flex-direction: column;
          gap: 6px;
        `}
      >
        {children}
      </div>
    </div>
  );
}
