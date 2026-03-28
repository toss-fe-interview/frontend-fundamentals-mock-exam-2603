import { ListRow, Button } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { ReservationStatusMyItemProps } from './_view-model';
import { css } from '@emotion/react';

export function ReservationStatusMyItem({ id, title, subtitle, handleCancel }: ReservationStatusMyItemProps) {
  return (
    <div
      key={id}
      css={css`
        padding: 14px 16px;
        border-radius: 14px;
        background: ${colors.grey50};
        border: 1px solid ${colors.grey200};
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
          <Button
            type="danger"
            style="weak"
            size="small"
            onClick={e => {
              e.stopPropagation();
              if (window.confirm('정말 취소하시겠습니까?')) {
                handleCancel();
              }
            }}
          >
            취소
          </Button>
        }
      />
    </div>
  );
}
