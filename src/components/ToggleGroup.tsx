import { css } from '@emotion/react';
import { Spacing, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';

interface ToggleOption<T extends string> {
  value: T;
  label: string;
}

interface ToggleGroupProps<T extends string> {
  label?: string;
  options: ToggleOption<T>[];
  selected: T[];
  onChange: (selected: T[]) => void;
}

export function ToggleGroup<T extends string>({ label, options, selected, onChange }: ToggleGroupProps<T>) {
  function handleToggle(value: T) {
    const isSelected = selected.includes(value);
    const nextSelected = isSelected ? selected.filter(item => item !== value) : [...selected, value];
    onChange(nextSelected);
  }

  return (
    <div>
      {label != null && (
        <>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
            {label}
          </Text>
          <Spacing size={8} />
        </>
      )}
      <div
        css={css`
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        `}
      >
        {options.map(option => {
          const isSelected = selected.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => handleToggle(option.value)}
              aria-label={option.label}
              aria-pressed={isSelected}
              css={css`
                padding: 8px 16px;
                border-radius: 20px;
                border: 1px solid ${isSelected ? colors.blue500 : colors.grey200};
                background: ${isSelected ? colors.blue50 : colors.grey50};
                color: ${isSelected ? colors.blue600 : colors.grey700};
                font-size: 14px;
                font-weight: 500;
                cursor: pointer;
                transition: all 0.15s;
                &:hover {
                  border-color: ${isSelected ? colors.blue500 : colors.grey400};
                }
              `}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
