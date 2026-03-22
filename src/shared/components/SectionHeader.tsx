import { css } from '@emotion/react';
import { Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';

type Props = {
  meta?: string;
  title: string;
};

const SectionHeader = ({ meta, title }: Props) => {
  return (
    <div
      css={css`
        display: flex;
        align-items: baseline;
        gap: 6px;
      `}
    >
      <Text typography="t5" fontWeight="bold" color={colors.grey900}>
        {title}
      </Text>
      {meta && (
        <Text typography="t7" fontWeight="medium" color={colors.grey500}>
          {meta}
        </Text>
      )}
    </div>
  );
};

export default SectionHeader;
