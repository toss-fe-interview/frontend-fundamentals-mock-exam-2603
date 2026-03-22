import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';
import { formatDate } from 'utils/date';

interface DateSelectorProps {
  date: string;
  onDateChange: (date: string) => void;
}

export function DateSelector({ date, onDateChange }: DateSelectorProps) {
  return (
    <input
      type="date"
      value={date}
      min={formatDate(new Date())}
      onChange={e => onDateChange(e.target.value)}
      aria-label="날짜"
      css={dateInputStyle}
    />
  );
}

const dateInputStyle = css`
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
