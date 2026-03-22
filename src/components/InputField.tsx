import { type ComponentPropsWithoutRef } from 'react';
import { css } from '@emotion/react';
import { Text, Select } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';

function FieldLabel({ label }: { label: string }) {
  return (
    <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
      {label}
    </Text>
  );
}

// ── Date ──

interface DateFieldProps extends Omit<ComponentPropsWithoutRef<'input'>, 'onChange' | 'type'> {
  label?: string;
  onValueChange: (value: string) => void;
}

function DateField({ label, onValueChange, ...inputProps }: DateFieldProps) {
  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    onValueChange(event.target.value);
  }

  return (
    <div css={fieldLayoutStyle}>
      {label != null && <FieldLabel label={label} />}
      <input type="date" {...inputProps} onChange={handleChange} css={inputStyle} />
    </div>
  );
}

// ── Number ──

interface NumberFieldProps extends Omit<ComponentPropsWithoutRef<'input'>, 'onChange' | 'type'> {
  label?: string;
  onValueChange: (value: number) => void;
}

function NumberField({ label, onValueChange, ...inputProps }: NumberFieldProps) {
  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    onValueChange(Number(event.target.value));
  }

  return (
    <div css={fieldLayoutStyle}>
      {label != null && <FieldLabel label={label} />}
      <input type="number" {...inputProps} onChange={handleChange} css={inputStyle} />
    </div>
  );
}

// ── Select ──

interface SelectFieldProps extends Omit<ComponentPropsWithoutRef<'select'>, 'onChange'> {
  label?: string;
  onValueChange: (value: string) => void;
}

function SelectField({ label, onValueChange, children, ...selectProps }: SelectFieldProps) {
  function handleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    onValueChange(event.target.value);
  }

  return (
    <div css={fieldLayoutStyle}>
      {label != null && <FieldLabel label={label} />}
      <Select {...selectProps} onChange={handleChange}>
        {children}
      </Select>
    </div>
  );
}

// ── Compound Export ──

export const InputField = Object.assign(() => null, {
  Date: DateField,
  Number: NumberField,
  Select: SelectField,
});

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

const fieldLayoutStyle = css`
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
`;
