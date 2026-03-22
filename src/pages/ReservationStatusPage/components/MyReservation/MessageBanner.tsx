import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';
import { Spacing, Text } from '_tosslib/components';
import { StatusMessage } from 'pages/ReservationStatusPage/components/MyReservation/hooks/useStatusMessage';

type MessageBannerProps = {
  message: StatusMessage;
};

export const MessageBanner = ({ message }: MessageBannerProps) => {
  return (
    <>
      {message && (
        <div
          css={css`
            padding: 0 24px;
          `}
        >
          <div
            css={css`
              padding: 10px 14px;
              border-radius: 10px;
              background: ${message.type === 'success' ? colors.blue50 : colors.red50};
              display: flex;
              align-items: center;
              gap: 8px;
            `}
          >
            <Text
              typography="t7"
              fontWeight="medium"
              color={message.type === 'success' ? colors.blue600 : colors.red500}
            >
              {message.text}
            </Text>
          </div>
          <Spacing size={12} />
        </div>
      )}
    </>
  );
};
