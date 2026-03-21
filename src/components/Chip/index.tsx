import { css } from '@emotion/react';
import { ChipOption } from './ChipOption';

type ChipProps = {
  options: { key: string; label: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
};

export function Chip({ options, selected, onChange }: ChipProps) {
  const handleClick = (key: string) => {
    const next = selected.includes(key) ? selected.filter(k => k !== key) : [...selected, key];
    onChange(next);
  };
  return (
    <div
      css={css`
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      `}
    >
      {options.map(option => (
        <ChipOption
          key={option.key}
          label={option.label}
          selected={selected.includes(option.key)}
          onClick={() => handleClick(option.key)}
        />
      ))}
    </div>
  );
}
