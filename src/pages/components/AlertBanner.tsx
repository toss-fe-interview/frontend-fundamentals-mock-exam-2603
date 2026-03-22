import { css } from '@emotion/react';
import { Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';

interface Props {
  type: 'success' | 'error';
  text: string;
  onDismiss?: () => void;
}

export function AlertBanner({ type, text, onDismiss }: Props) {
  const isSuccess = type === 'success';

  return (
    <div
      role="alert"
      css={css`
        padding: 10px 14px; border-radius: 10px;
        background: ${isSuccess ? colors.blue50 : colors.red50};
        display: flex; align-items: center; gap: 8px;
      `}
    >
      <Text
        typography="t7"
        fontWeight="medium"
        color={isSuccess ? colors.blue600 : colors.red500}
        css={css`flex: 1;`}
      >
        {text}
      </Text>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="닫기"
          css={css`
            background: none; border: none; cursor: pointer; padding: 2px 6px;
            color: ${isSuccess ? colors.blue400 : colors.red400}; font-size: 16px;
            &:hover { opacity: 0.7; }
          `}
        >
          &times;
        </button>
      )}
    </div>
  );
}
