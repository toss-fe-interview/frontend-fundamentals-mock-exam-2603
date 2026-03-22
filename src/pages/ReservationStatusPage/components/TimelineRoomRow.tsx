import { css } from '@emotion/react';
import { Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { Reservation } from 'models/reservation';
import { ReservationBlock } from './ReservationBlock';
import { roomLabelColStyle } from './TimelineHeader';

interface TimelineRoomRowProps {
  room: { id: string; name: string };
  reservations: Reservation[];
  activeReservationId: string | null;
  onToggleReservation: (id: string) => void;
  isFirst: boolean;
}

export function TimelineRoomRow({
  room,
  reservations,
  activeReservationId,
  onToggleReservation,
  isFirst,
}: TimelineRoomRowProps) {
  return (
    <div css={rowStyle(!isFirst)}>
      <div css={roomLabelColStyle}>
        <Text typography="t7" fontWeight="medium" color={colors.grey700} ellipsisAfterLines={1} css={nameTextStyle}>
          {room.name}
        </Text>
      </div>
      <div css={timelineStyle}>
        {reservations.map(reservation => (
          <ReservationBlock
            key={reservation.id}
            reservation={reservation}
            roomName={room.name}
            isActive={activeReservationId === reservation.id}
            onToggle={() => onToggleReservation(reservation.id)}
          />
        ))}
      </div>
    </div>
  );
}

const rowStyle = (hasMarginTop: boolean) => css`
  display: flex;
  align-items: center;
  height: 32px;
  ${hasMarginTop ? 'margin-top: 4px;' : ''}
`;

const nameTextStyle = css`
  font-size: 12px;
`;

const timelineStyle = css`
  flex: 1;
  height: 24px;
  background: ${colors.white};
  border-radius: 6px;
  position: relative;
  overflow: visible;
`;
