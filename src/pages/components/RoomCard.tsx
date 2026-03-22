import { css } from '@emotion/react';
import { Text, ListRow } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';

const EQUIPMENT_LABELS: Record<string, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

interface RoomCardProps {
  name: string;
  floor: number;
  capacity: number;
  equipment: string[];
  selected: boolean;
  onClick: () => void;
}

export function RoomCard({ name, floor, capacity, equipment, selected, onClick }: RoomCardProps) {
  return (
    <div
      onClick={onClick}
      role="button"
      aria-pressed={selected}
      aria-label={name}
      css={css`
        cursor: pointer;
        padding: 14px 16px;
        border-radius: 14px;
        border: 2px solid ${selected ? colors.blue500 : colors.grey200};
        background: ${selected ? colors.blue50 : colors.white};
        transition: all 0.15s;
        &:hover {
          border-color: ${selected ? colors.blue500 : colors.grey300};
        }
      `}
    >
      <ListRow
        contents={
          <ListRow.Text2Rows
            top={name}
            topProps={{ typography: 't6', fontWeight: 'bold', color: colors.grey900 }}
            bottom={`${floor}층 · ${capacity}명 · ${equipment.map(e => EQUIPMENT_LABELS[e]).join(', ')}`}
            bottomProps={{ typography: 't7', color: colors.grey600 }}
          />
        }
        right={
          selected ? (
            <Text typography="t7" fontWeight="bold" color={colors.blue500}>
              선택됨
            </Text>
          ) : undefined
        }
      />
    </div>
  );
}
