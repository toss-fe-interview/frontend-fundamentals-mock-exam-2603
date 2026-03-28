import { css } from '@emotion/react';
import { ChipOption } from './ChipOption';

type ChipProps = {
  options: { key: string; label: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
};

export function Chip({ options, selected, onChange }: ChipProps) {
  return (
    <fieldset
      css={css`
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        border: none;
        padding: 0;
        margin: 0;
      `}
    >
      {options.map(option => (
        <ChipOption
          key={option.key}
          checked={selected.includes(option.key)}
          onChange={() => {
            const next = selected.includes(option.key)
              ? selected.filter(k => k !== option.key)
              : [...selected, option.key];
            onChange(next);
          }}
        >
          {option.label}
        </ChipOption>
      ))}
    </fieldset>
  );
}
