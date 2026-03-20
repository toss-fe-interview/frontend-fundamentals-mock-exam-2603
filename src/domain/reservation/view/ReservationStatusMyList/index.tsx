import { ReservationStatusMyListViewModelParams, useReservationStatusMyListViewModel } from './_view-model';
import { ReservationStatusMyItem } from './ResevationStatusMyItem';
import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';
import { Spacing, Text } from '_tosslib/components';

export function ReservationStatusMyList(params: ReservationStatusMyListViewModelParams) {
  const { isEmpty, caption, reservations } = useReservationStatusMyListViewModel(params);
  return (
    <>
      <div
        css={css`
          display: flex;
          align-items: baseline;
          gap: 6px;
        `}
      >
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          내 예약
        </Text>
        {!isEmpty && (
          <Text typography="t7" fontWeight="medium" color={colors.grey500}>
            {caption}
          </Text>
        )}
      </div>
      <Spacing size={16} />
      {isEmpty ? (
        <div
          css={css`
            padding: 40px 0;
            text-align: center;
            background: ${colors.grey50};
            border-radius: 14px;
          `}
        >
          <Text typography="t6" color={colors.grey500}>
            예약 내역이 없습니다.
          </Text>
        </div>
      ) : (
        <div
          css={css`
            display: flex;
            flex-direction: column;
            gap: 10px;
          `}
        >
          {reservations.map(reservation => (
            <ReservationStatusMyItem key={reservation.id} {...reservation} />
          ))}
        </div>
      )}
    </>
  );
}
