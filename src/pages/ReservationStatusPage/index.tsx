import { css } from '@emotion/react';
import { ComponentProps, Suspense, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ErrorBoundary } from 'react-error-boundary';
import { Top, Spacing, Border, Button, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { formatDateToYYYYMMDD } from 'utils/format';
import { useNavigationMessage, type NavigationMessage } from 'hooks/use-navigation-message';
import { Timeline } from 'components/Timeline';
import { ReservationList } from 'components/ReservationList';
import { queryKeys } from 'queries/query-keys';

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [date, setDate] = useState(formatDateToYYYYMMDD(new Date()));
  const [message] = useNavigationMessage();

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
        <DateInput value={date} onChange={setDate} min={formatDateToYYYYMMDD(new Date())} aria-label="날짜" />
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <ErrorBoundary
        FallbackComponent={Timeline.Error}
        onReset={() => {
          queryClient.invalidateQueries({ queryKey: queryKeys.reservations.byDate(date) });
        }}
      >
        <Suspense fallback={<Timeline.Loading />}>
          <Timeline date={date} />
        </Suspense>
      </ErrorBoundary>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {message && <MessageBanner type={message.type} text={message.text} />}

      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <ErrorBoundary
          FallbackComponent={ReservationList.Error}
          onReset={() => {
            queryClient.invalidateQueries({ queryKey: queryKeys.reservations.my() });
          }}
        >
          <Suspense fallback={<ReservationList.Loading />}>
            <ReservationList />
          </Suspense>
        </ErrorBoundary>
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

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

interface DateInputProps extends Omit<ComponentProps<'input'>, 'onChange' | 'type'> {
  onChange?: (value: string) => void;
}

function DateInput({ onChange, ...props }: DateInputProps) {
  return <input type="date" onChange={e => onChange?.(e.target.value)} css={inputStyle} {...props} />;
}

function MessageBanner({ type, text }: NavigationMessage) {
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
          background: ${type === 'success' ? colors.blue50 : colors.red50};
          display: flex;
          align-items: center;
          gap: 8px;
        `}
      >
        <Text typography="t7" fontWeight="medium" color={type === 'success' ? colors.blue600 : colors.red500}>
          {text}
        </Text>
      </div>
      <Spacing size={12} />
    </div>
  );
}

const inputStyle = css`
  box-sizing: border-box;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.5;
  height: 48px;
  background-color: ${colors.grey50};
  border-radius: 12px;
  color: ${colors.grey800};
  width: 100%;
  border: 1px solid ${colors.grey200};
  padding: 0 16px;
  outline: none;
  transition: border-color 0.15s;
  &:focus {
    border-color: ${colors.blue500};
  }
`;
