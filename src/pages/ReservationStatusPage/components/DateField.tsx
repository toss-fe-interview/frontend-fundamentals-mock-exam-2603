import { type ComponentPropsWithoutRef } from 'react';
import { css } from '@emotion/react';
import { Spacing, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';

// TODO: label 이라는 네임이 좀 어색함
interface Props extends Omit<ComponentPropsWithoutRef<'input'>, 'onChange' | 'type'> {
  label: string;
  onValueChange: (value: string) => void;
}

export function DateField({ label, onValueChange, ...inputProps }: Props) {
  return (
    <div
      css={css`
        padding: 0 24px;
      `}
    >
      <Text typography="t5" fontWeight="bold" color={colors.grey900}>
        {label}
      </Text>
      <Spacing size={16} />

      <input
        type="date"
        {...inputProps}
        onChange={event => onValueChange(event.target.value)}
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
    </div>
  );
}
