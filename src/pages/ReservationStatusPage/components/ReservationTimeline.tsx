import { useState } from 'react';
import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';
import { Room } from 'models/room';
import { Reservation } from 'models/reservation';
import { TimelineHeader } from './TimelineHeader';
import { TimelineRoomRow } from './TimelineRoomRow';

interface ReservationTimelineProps {
  rooms: Room[];
  reservations: Reservation[];
}

export function ReservationTimeline({ rooms, reservations }: ReservationTimelineProps) {
  const [activeReservationId, setActiveReservationId] = useState<string | null>(null);

  const handleToggle = (id: string) => {
    setActiveReservationId(prev => (prev === id ? null : id));
  };

  return (
    <div css={boxStyle}>
      <TimelineHeader />

      {rooms.map((room, index) => (
        <TimelineRoomRow
          key={room.id}
          room={room}
          reservations={reservations.filter(r => r.roomId === room.id)}
          activeReservationId={activeReservationId}
          onToggleReservation={handleToggle}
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
