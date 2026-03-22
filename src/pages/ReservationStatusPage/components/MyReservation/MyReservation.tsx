import { useQuery } from '@tanstack/react-query';
import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';
import { Spacing, Text } from '_tosslib/components';
import { useReservationQueries } from '../../../../api/query/reservation';
import { useStatusMessage } from './hooks/useStatusMessage';
import { ReservationList } from './ReservationList';
import { MessageBanner } from './MessageBanner';
import { useCancelReservation } from '../../../../api/mutations/reservation';

export const MyReservation = () => {
  const { data: myReservationList = [] } = useQuery(useReservationQueries.byMy());
  const { mutateAsync: cancelMutation } = useCancelReservation();
  const [message, trigger] = useStatusMessage({
    successMessage: '예약이 취소되었습니다.',
    errorMessage: '취소에 실패했습니다.',
  });

  const handleCancel = (id: string) => {
    trigger(async () => {
      await cancelMutation(id);
    });
  };

  return (
    <>
      {/* 메시지 배너 */}
      <MessageBanner message={message} />
      {/* 내 예약 목록 */}
      <div
        css={css`
          padding: 0 24px;
        `}
      >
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
          {myReservationList.length > 0 && (
            <Text typography="t7" fontWeight="medium" color={colors.grey500}>
              {myReservationList.length}건
            </Text>
          )}
        </div>
        <Spacing size={16} />
        <ReservationList myReservationList={myReservationList} onCancel={handleCancel} />
      </div>
    </>
  );
};
