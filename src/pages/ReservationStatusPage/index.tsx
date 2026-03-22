import { css } from '@emotion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Top, Spacing, Border, Button, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { formatDateToYYYYMMDD } from 'utils/format';
import { useCancelReservationMutation } from 'queries/cancel-reservation-mutation-options';
import { useNavigationMessage, type NavigationMessage } from 'hooks/use-navigation-message';
import { Timeline } from 'components/Timeline';
import { ReservationList } from 'components/ReservationList';

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const [date, setDate] = useState(formatDateToYYYYMMDD(new Date()));
  const [message, setMessage] = useNavigationMessage();
  const cancelMutation = useCancelReservationMutation();

  const handleCancel = async (id: string) => {
    try {
      await cancelMutation.mutateAsync(id);
      setMessage({ type: 'success', text: '예약이 취소되었습니다.' });
    } catch {
      setMessage({ type: 'error', text: '취소에 실패했습니다.' });
    }
  };

  return (
    <div css={css`background: ${colors.white}; padding-bottom: 40px;`}>
      <Top.Top03 css={css`padding-left: 24px; padding-right: 24px;`}>
        회의실 예약
      </Top.Top03>

      <Spacing size={24} />

      <DateInput value={date} onChange={setDate} />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <Timeline date={date} />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {message && <MessageBanner type={message.type} text={message.text} />}

      <div css={css`padding: 0 24px;`}>
        <div css={css`display: flex; align-items: baseline; gap: 6px;`}>
          <Text typography="t5" fontWeight="bold" color={colors.grey900}>내 예약</Text>
          <Spacing size={16} />
        </div>
        <ReservationList
          right={(id) => (
            <Button
              type="danger"
              style="weak"
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                if (window.confirm('정말 취소하시겠습니까?')) {
                  handleCancel(id);
                }
              }}
            >
              취소
            </Button>
          )}
        />
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <div css={css`padding: 0 24px;`}>
        <Button display="full" onClick={() => navigate('/booking')}>
          예약하기
        </Button>
      </div>
      <Spacing size={24} />
    </div>
  );
}

// 지역 컴포넌트

function DateInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div css={css`padding: 0 24px;`}>
      <Text typography="t5" fontWeight="bold" color={colors.grey900}>
        날짜 선택
      </Text>
      <Spacing size={16} />
      <div css={css`display: flex; flex-direction: column; gap: 6px;`}>
        <input
          type="date"
          value={value}
          min={formatDateToYYYYMMDD(new Date())}
          onChange={e => onChange(e.target.value)}
          aria-label="날짜"
          css={css`
            box-sizing: border-box; font-size: 16px; font-weight: 500; line-height: 1.5; height: 48px;
            background-color: ${colors.grey50}; border-radius: 12px; color: ${colors.grey800};
            width: 100%; border: 1px solid ${colors.grey200}; padding: 0 16px; outline: none;
            transition: border-color 0.15s; &:focus { border-color: ${colors.blue500}; }
          `}
        />
      </div>
    </div>
  );
}

function MessageBanner({ type, text }: NavigationMessage) {
  return (
    <div css={css`padding: 0 24px;`}>
      <div
        css={css`
          padding: 10px 14px; border-radius: 10px;
          background: ${type === 'success' ? colors.blue50 : colors.red50};
          display: flex; align-items: center; gap: 8px;
        `}
      >
        <Text
          typography="t7"
          fontWeight="medium"
          color={type === 'success' ? colors.blue600 : colors.red500}
        >
          {text}
        </Text>
      </div>
      <Spacing size={12} />
    </div>
  );
}
