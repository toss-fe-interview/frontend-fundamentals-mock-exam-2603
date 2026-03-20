import { css } from '@emotion/react';
import { Spacing, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { Reservation } from 'pages/remotes';
import MyReservationItem from './MyReservationItem';
import { useMyReservation } from 'pages/ReservationStatusPage/hooks/use-my-reservation';
import MessageBanner from 'pages/ReservationStatusPage/features/message-banner/MessageBanner';

const MyReservations = () => {
  const { message, myReservationList, getRoomName, handleCancel } = useMyReservation();

  return (
    <>
      {message && <MessageBanner {...message} />}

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

        {myReservationList.length === 0 ? (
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
            {myReservationList.map((res: Reservation) => (
              <MyReservationItem key={res.id} res={res} getRoomName={getRoomName} handleCancel={handleCancel} />
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default MyReservations;
