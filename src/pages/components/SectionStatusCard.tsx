import { css } from '@emotion/react';

import { Button, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';

interface SectionStatusCardProps {
  message: string;
  tone: 'loading' | 'error';
  onRetry?: () => void;
}

export function SectionStatusCard({
  message,
  tone,
  onRetry,
}: SectionStatusCardProps) {
  return (
    <div
      css={css`
        padding: 24px 20px;
        border-radius: 14px;
        border: 1px solid ${tone === 'error' ? colors.red100 : colors.grey200};
        background: ${tone === 'error' ? colors.red50 : colors.grey50};
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
        text-align: center;
      `}
    >
      <Text
        typography="t6"
        fontWeight="medium"
        color={tone === 'error' ? colors.red500 : colors.grey600}
      >
        {message}
      </Text>
      {onRetry && (
        <Button size="small" onClick={onRetry}>
          다시 시도
        </Button>
      )}
    </div>
  );
}
