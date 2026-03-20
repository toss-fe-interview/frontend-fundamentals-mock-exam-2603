import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';
import { Text, Spacing } from '_tosslib/components';
import { RoomBookingItem } from './RoomBookingItem';
import { useRoomBookingListViewModel } from './_view-model';
import { Room } from '@/domain/reservation'; // TODO: View 가 여전히 Model을 보고 있는 문제점 해결 필요

export function RoomBookingList({ rooms: modelRooms }: { rooms: Room[] }) {
  const { caption, rooms } = useRoomBookingListViewModel(modelRooms);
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
          예약 가능 회의실
        </Text>
        <Text typography="t7" fontWeight="medium" color={colors.grey500}>
          {caption}
        </Text>
      </div>
      <Spacing size={16} />

      {rooms.length === 0 ? (
        <div
          css={css`
            padding: 40px 0;
            text-align: center;
            background: ${colors.grey50};
            border-radius: 14px;
          `}
        >
          <Text typography="t6" color={colors.grey500}>
            조건에 맞는 회의실이 없습니다.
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
          {rooms.map(room => (
            <RoomBookingItem {...room} />
          ))}
        </div>
      )}
    </>
  );
}

export default RoomBookingList;
