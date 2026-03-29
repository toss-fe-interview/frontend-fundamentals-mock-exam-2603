import { css } from '@emotion/react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Spacing, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { formatDate } from 'pages/utils';

/**
 * date input의 value와 URL 쿼리 파라미터를 동기화한다.
 * input은 빈 문자열 중간 상태를 허용해야 하지만 URL은 유효한 날짜만 담아야 하므로,
 * useState를 버퍼로 두고 유효한 값일 때만 URL에 반영한다.
 */
function useDateSearchParam() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlDate = searchParams.get('date')!;
  const [inputValue, setInputValue] = useState(urlDate);

  const setDate = (value: string) => {
    setInputValue(value);
    if (value) {
      setSearchParams(prev => {
        prev.set('date', value);
        return prev;
      }, { replace: true });
    }
  };

  return [inputValue, setDate] as const;
}

export function ReservationDatePicker() {
  const [date, setDate] = useDateSearchParam();

  return (
    <div css={css`padding: 0 24px;`}>
      <Text typography="t5" fontWeight="bold" color={colors.grey900}>
        날짜 선택
      </Text>
      <Spacing size={16} />
      <div css={css`display: flex; flex-direction: column; gap: 6px;`}>
        <input
          type="date"
          value={date}
          min={formatDate(new Date())}
          onChange={e => setDate(e.target.value)}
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
