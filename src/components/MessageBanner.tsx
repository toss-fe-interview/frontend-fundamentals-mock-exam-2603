import { css } from '@emotion/react';
import { Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';

interface Message {
  type: 'success' | 'error';
  text: string;
}

interface MessageBannerProps {
  message: Message;
}

const TEXT_COLOR = {
  success: colors.blue600,
  error: colors.red500,
} as const;

const BACKGROUND_COLOR = {
  success: colors.blue50,
  error: colors.red50,
} as const;

export function MessageBanner({ message }: MessageBannerProps) {
  return (
    <div css={bannerStyle(message.type)}>
      <Text typography="t7" fontWeight="medium" color={TEXT_COLOR[message.type]}>
        {message.text}
      </Text>
    </div>
  );
}

const bannerStyle = (type: Message['type']) => css`
  padding: 10px 14px;
  border-radius: 10px;
  background: ${BACKGROUND_COLOR[type]};
  display: flex;
  align-items: center;
  gap: 8px;
`;
