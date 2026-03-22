import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';
import { useSuspenseRooms, useSuspenseReservations } from 'hooks/queries';
import { TimelineHeader } from './TimelineHeader';
import { TimelineRoomRow } from './TimelineRoomRow';

interface ReservationTimelineProps {
  date: string;
}

export function ReservationTimeline({ date }: ReservationTimelineProps) {
  const { data: rooms } = useSuspenseRooms();
  const { data: reservations } = useSuspenseReservations(date);

  return (
    <div css={boxStyle}>
      <TimelineHeader />

      {rooms.map((room, index) => (
        <TimelineRoomRow
          key={room.id}
          room={room}
          reservations={reservations.filter(r => r.roomId === room.id)}
          isFirst={index === 0}
        />
      ))}
    </div>
  );
}

const boxStyle = css`
  background: ${colors.grey50};
  border-radius: 14px;
  padding: 16px;
`;
