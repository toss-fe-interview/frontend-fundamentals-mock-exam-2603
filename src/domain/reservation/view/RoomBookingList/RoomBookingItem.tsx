import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';
import { ListRow, Text } from '_tosslib/components';
import { RoomBookingItemProps } from './_view-model';

export function RoomBookingItem(props: RoomBookingItemProps & { isSelected: boolean; handleSelect: () => void }) {
  const { id, title, subtitle, isSelected, handleSelect } = props;
  return (
    <div
      key={id}
      onClick={handleSelect}
      role="button"
      aria-pressed={isSelected}
      aria-label={title}
      css={css`
        cursor: pointer;
        padding: 14px 16px;
        border-radius: 14px;
        border: 2px solid ${isSelected ? colors.blue500 : colors.grey200};
        background: ${isSelected ? colors.blue50 : colors.white};
        transition: all 0.15s;
        &:hover {
          border-color: ${isSelected ? colors.blue500 : colors.grey300};
        }
      `}
    >
      <ListRow
        contents={
          <ListRow.Text2Rows
            top={title}
            topProps={{ typography: 't6', fontWeight: 'bold', color: colors.grey900 }}
            bottom={subtitle}
            bottomProps={{ typography: 't7', color: colors.grey600 }}
          />
        }
        right={
          isSelected ? (
            <Text typography="t7" fontWeight="bold" color={colors.blue500}>
              선택됨
            </Text>
          ) : undefined
        }
      />
    </div>
  );
}
