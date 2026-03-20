import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';
import { Text, Spacing } from '_tosslib/components';
import { RoomBookingItem } from './RoomBookingItem';
import { useRoomBookingListViewModel, type RoomBookingListViewModelParams } from './_view-model';

export function RoomBookingList({ rooms: modelRooms, selectedRoomId, onSelect }: RoomBookingListViewModelParams) {
  // TODO: model layer를 어디서 끊을지 좀 더 고민해보기
  // TODO: controlled component 방식에서 벗어날 수 없을지?
  const { caption, rooms } = useRoomBookingListViewModel({ rooms: modelRooms, selectedRoomId, onSelect });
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
          {/* TODO: isEmpty 조건 없었는지 확인 필요 */}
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
            <RoomBookingItem {...room} key={room.id} />
          ))}
        </div>
      )}
    </>
  );
}

export default RoomBookingList;
