import { css } from '@emotion/react';
import { Text, Spacing } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { formatDateISO } from 'utils/dates';

type Props = {
  value: string;
  onChange: (date: string) => void;
};

export const DatePicker = ({ value, onChange }: Props) => {
  return (
    <div
      css={css`
        padding: 0 24px;
      `}
    >
      <Text typography="t5" fontWeight="bold" color={colors.grey900}>
        날짜 선택
      </Text>
      <Spacing size={16} />
      <input
        type="date"
        value={value}
        min={formatDateISO(new Date())}
        onChange={e => onChange(e.target.value)}
        aria-label="날짜 선택"
        css={inputStyle}
      />
    </div>
  );
};

const inputStyle = css`
  box-sizing: border-box;
  font-size: 16px;
  font-weight: 500;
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
