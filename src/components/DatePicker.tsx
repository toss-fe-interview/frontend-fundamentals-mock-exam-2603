import { css } from '@emotion/react';
import { colors } from '@/_tosslib/constants/colors';
import { formatDate } from '@/utils';

// 모듈 레벨 상수로 호이스팅 — 매 렌더마다 new Date() 호출 방지
const TODAY = formatDate(new Date());

interface DatePickerProps {
  value: string;
  onChange: (date: string) => void;
  min?: string;
}

export function DatePicker({ value, onChange, min }: DatePickerProps) {
  return (
    <input
      type="date"
      value={value}
      min={min ?? TODAY}
      onChange={e => onChange(e.target.value)}
      aria-label="날짜"
      css={css`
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
      `}
    />
  );
}
