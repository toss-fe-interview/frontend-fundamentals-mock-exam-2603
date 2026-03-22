import { css } from '@emotion/react';
import { Button, ListRow, Spacing, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { Room } from 'pages/remotes';
import EmptyStateCard from 'shared/components/EmptyStateCard';
import SectionHeader from 'shared/components/SectionHeader';
import { EQUIPMENT_LABELS } from 'shared/constants/equipment';

type Props = {
  availableRooms: Room[];
  isPending: boolean;
  onBook: () => void;
  onSelectRoom: (roomId: string) => void;
  selectedRoomId: string | null;
};

const AvailableRoomsSection = ({ availableRooms, isPending, onBook, onSelectRoom, selectedRoomId }: Props) => {
  return (
    <>
      <SectionHeader title="예약 가능 회의실" meta={`${availableRooms.length}개`} />
      <Spacing size={16} />

      {availableRooms.length === 0 ? (
        <EmptyStateCard message="조건에 맞는 회의실이 없습니다." />
      ) : (
        <div
          css={css`
            display: flex;
            flex-direction: column;
            gap: 10px;
          `}
        >
          {availableRooms.map(room => {
            const isSelected = selectedRoomId === room.id;

            return (
              <div
                key={room.id}
                onClick={() => onSelectRoom(room.id)}
                role="button"
                aria-pressed={isSelected}
                aria-label={room.name}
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
                      top={room.name}
                      topProps={{ typography: 't6', fontWeight: 'bold', color: colors.grey900 }}
                      bottom={`${room.floor}층 · ${room.capacity}명 · ${room.equipment
                        .map(equipment => EQUIPMENT_LABELS[equipment])
                        .join(', ')}`}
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
          })}
        </div>
      )}

      <Spacing size={16} />
      <Button display="full" onClick={onBook} disabled={isPending}>
        {isPending ? '예약 중...' : '확정'}
      </Button>
    </>
  );
};

export default AvailableRoomsSection;
