import { css } from '@emotion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Top, Spacing, Border, Button, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { InputField } from 'components/InputField';
import { ReservationTimeline } from './components/ReservationTimeline';
import { MyReservationList } from './components/MyReservationList';
import { formatDate } from 'utils/format';
import { useFlashMessage } from './hooks/useFlashMessage';

const TODAY = formatDate(new Date());

export function ReservationStatusPage() {
  const navigate = useNavigate();

  const [date, setDate] = useState(TODAY);

  const { message, setMessage } = useFlashMessage();

  return (
    <div
      css={css`
        background: ${colors.white};
        padding-bottom: 40px;
      `}
    >
      <Top.Top03
        css={css`
          padding-left: 24px;
          padding-right: 24px;
        `}
      >
        회의실 예약
      </Top.Top03>
      <Spacing size={24} />

      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          날짜 선택
        </Text>
        <Spacing size={16} />
        <InputField.Date aria-label="날짜" value={date} onValueChange={setDate} min={TODAY} />
      </div>
      <Divider />

      <ReservationTimeline title="예약 현황" date={date} />
      <Divider />

      {message != null ? <MessageBanner message={message.text} variant={message.type} /> : null}

      <MyReservationList
        title="내 예약"
        onCancelSuccess={() => setMessage({ type: 'success', text: '예약이 취소되었습니다.' })}
        onCancelError={() => setMessage({ type: 'error', text: '취소에 실패했습니다.' })}
      />
      <Divider />

      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <Button display="full" onClick={() => navigate('/booking')}>
          예약하기
        </Button>
      </div>
      <Spacing size={24} />
    </div>
  );
}

function Divider() {
  return (
    <>
      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />
    </>
  );
}

interface MessageBannerProps {
  message: string;
  variant: 'success' | 'error';
}

function MessageBanner({ message, variant }: MessageBannerProps) {
  const isSuccess = variant === 'success';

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
        <Text typography="t7" fontWeight="medium" color={isSuccess ? colors.blue600 : colors.red500}>
          {message}
        </Text>
      </div>
      <Spacing size={12} />
    </div>
  );
}
