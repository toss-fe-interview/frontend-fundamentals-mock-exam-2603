import { css } from '@emotion/react';
import { Text, Spacing } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';

interface MessageBannerProps {
  type: 'success' | 'error';
  message: string;
}

/**
 * 성공/에러 메시지를 표시하는 배너 컴포넌트
 */
export function MessageBanner({ type, message }: MessageBannerProps) {
  const isSuccess = type === 'success';

  return (
    <div
      css={css`
        padding: 0 24px;
      `}
    >
      <div
        css={css`
          padding: 10px 14px;
          border-radius: 10px;
          background: ${isSuccess ? colors.blue50 : colors.red50};
          display: flex;
          align-items: center;
          gap: 8px;
        `}
      >
        <Text
          typography="t7"
          fontWeight="medium"
          color={isSuccess ? colors.blue600 : colors.red500}
        >
          {message}
        </Text>
      </div>
      <Spacing size={12} />
    </div>
  );
}
