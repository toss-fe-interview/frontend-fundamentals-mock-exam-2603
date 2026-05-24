import { css } from '@emotion/react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Text, Spacing, ListRow, Button } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { type FilterRoom, type OrderByRoom } from 'models/room.model';
import { roomsQueryOptions } from 'queries/rooms-query-options';
import { useSelectedRoomId } from 'hooks/use-selected-room-id';
import { EQUIPMENT_LABELS } from 'constants/reservation';
import type { FallbackProps } from 'react-error-boundary';

interface RoomListProps {
  filters?: FilterRoom[];
  orderBy?: OrderByRoom;
  limit?: number;
}

export function RoomList({ filters, orderBy, limit }: RoomListProps) {
  const { data } = useSuspenseQuery(roomsQueryOptions({ filters, orderBy, limit }));

  if (data.length === 0) {
    return <RoomList.Empty />;
  }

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
          {data.length}개
        </Text>
      </div>
      <Spacing size={16} />
      <div
        css={css`
          display: flex;
          flex-direction: column;
          gap: 10px;
        `}
      >
        {data.map(room => (
          <RoomList.Item
            key={room.id}
            id={room.id}
            top={room.name}
            bottom={`${room.floor}층 · ${room.capacity}명 · ${room.equipment.map(e => EQUIPMENT_LABELS[e]).join(', ')}`}
          />
        ))}
      </div>
    </>
  );
}

interface RoomListItemProps {
  id: string;
  top: string;
  bottom: string;
}

RoomList.Item = function Item({ id, top, bottom }: RoomListItemProps) {
  const [selectedRoomId, setSelectedRoomId] = useSelectedRoomId();
  const isSelected = selectedRoomId === id;

  return (
    <div
      onClick={() => setSelectedRoomId(id)}
      role="button"
      aria-pressed={isSelected}
      aria-label={top}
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
            top={top}
            topProps={{ typography: 't6', fontWeight: 'bold', color: colors.grey900 }}
            bottom={bottom}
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
};

RoomList.Empty = () => <Placeholder text="조건에 맞는 회의실이 없습니다." />;

RoomList.Loading = () => <Placeholder text="회의실을 불러오는 중..." />;

RoomList.Error = ({ error, resetErrorBoundary }: FallbackProps) => {
  const message = error instanceof Error ? error.message : '회의실을 불러오는 중 오류가 발생했습니다.';
  return (
    <ListRow
      contents={
        <ListRow.Text2Rows
          top={message}
          topProps={{ typography: 't6', color: colors.red500 }}
          bottom=""
          bottomProps={{}}
        />
      }
      right={
        <Button size="small" onClick={() => resetErrorBoundary()}>
          재시도
        </Button>
      }
    />
  );
};

function Placeholder({ text }: { text: string }) {
  return (
    <div
      css={css`
        padding: 40px 0;
        text-align: center;
        background: ${colors.grey50};
        border-radius: 14px;
      `}
    >
      <Text typography="t6" color={colors.grey500}>
        {text}
      </Text>
    </div>
  );
}
