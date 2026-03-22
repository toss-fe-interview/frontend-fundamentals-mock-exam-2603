import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';
import { ALL_EQUIPMENTS, EQUIPMENT_LABELS } from 'constants/index';

interface EquipmentSelectorProps {
  selected: string[];
  onChange: (equipment: string[]) => void;
}

export function EquipmentSelector({ selected, onChange }: EquipmentSelectorProps) {
  return (
    <div css={groupStyle}>
      {ALL_EQUIPMENTS.map(eq => {
        const isSelected = selected.includes(eq);

        return (
          <button
            key={eq}
            type="button"
            onClick={() => {
              const next = isSelected ? selected.filter(e => e !== eq) : [...selected, eq];
              onChange(next);
            }}
            aria-label={EQUIPMENT_LABELS[eq]}
            aria-pressed={isSelected}
            css={buttonStyle(isSelected)}
          >
            {EQUIPMENT_LABELS[eq]}
          </button>
        );
      })}
    </div>
  );
}

const groupStyle = css`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

const buttonStyle = (selected: boolean) => css`
  padding: 8px 16px;
  border-radius: 20px;
  border: 1px solid ${selected ? colors.blue500 : colors.grey200};
  background: ${selected ? colors.blue50 : colors.grey50};
  color: ${selected ? colors.blue600 : colors.grey700};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
  &:hover {
    border-color: ${selected ? colors.blue500 : colors.grey400};
  }
`;
