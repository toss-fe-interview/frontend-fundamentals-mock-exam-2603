import { css } from '@emotion/react';
import { Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';

interface RoomLabelProps {
  name: string;
}

/**
 * 타임라인에서 회의실 이름을 표시하는 레이블
 */
export function RoomLabel({ name }: RoomLabelProps) {
  return (
    <div
      css={css`
        width: 80px;
        flex-shrink: 0;
        padding-right: 8px;
      `}
    >
      <Text
        typography="t7"
        fontWeight="medium"
        color={colors.grey700}
        ellipsisAfterLines={1}
        css={css`
          font-size: 12px;
        `}
      >
        {name}
      </Text>
    </div>
  );
}
