import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';
import { Text, Spacing } from '_tosslib/components';
import { RoomBookingItem } from './RoomBookingItem';
import { useRoomBookingListViewModel, type RoomBookingListViewModelParams } from './_view-model';

export function RoomBookingList({ rooms: modelRooms, selectedRoomId, onSelect }: RoomBookingListViewModelParams) {
  const { caption, rooms, isEmpty } = useRoomBookingListViewModel({ rooms: modelRooms, selectedRoomId, onSelect });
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
            <RoomBookingItem {...room} key={room.id} />
          ))}
        </div>
      )}
    </>
  );
}

export default RoomBookingList;
