import { css } from '@emotion/react';
import { match, P } from 'ts-pattern';
import { Spacing, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { FlashMessage } from '../hooks/useFlashMessage';

interface Props {
  message: FlashMessage | null;
}

export function MessageBanner({ message }: Props) {
  return match(message)
    .with(P.nullish, () => null)
    .with({ type: 'success' }, ({ text }) => (
      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <div
          css={css`
            padding: 10px 14px;
            border-radius: 10px;
            background: ${colors.blue50};
            display: flex;
            align-items: center;
            gap: 8px;
          `}
        >
          <Text typography="t7" fontWeight="medium" color={colors.blue600}>
            {text}
          </Text>
        </div>
        <Spacing size={12} />
      </div>
    ))
    .with({ type: 'error' }, ({ text }) => (
      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <div
          css={css`
            padding: 10px 14px;
            border-radius: 10px;
            background: ${colors.red50};
            display: flex;
            align-items: center;
            gap: 8px;
          `}
        >
          <Text typography="t7" fontWeight="medium" color={colors.red500}>
            {text}
          </Text>
        </div>
        <Spacing size={12} />
      </div>
    ))
    .exhaustive();
}
