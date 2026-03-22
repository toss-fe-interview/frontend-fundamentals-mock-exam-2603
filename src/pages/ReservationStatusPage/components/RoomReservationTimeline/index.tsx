import { css } from '@emotion/react';
import { useState } from 'react';
import { colors } from '_tosslib/constants/colors';
import { EQUIPMENT_LABELS } from 'pages/ReservationStatusPage/constants';
import { TimelineHeader } from './TimelineHeader';
import { RoomLabel } from './RoomLabel';
import { ReservationBlock } from './ReservationBlock';

const TIME_SLOTS: string[] = [];
for (let h = 9; h <= 20; h++) {
  TIME_SLOTS.push(`${String(h).padStart(2, '0')}:00`);
  if (h < 20) {
    TIME_SLOTS.push(`${String(h).padStart(2, '0')}:30`);
  }
}

const HOUR_LABELS = TIME_SLOTS.filter(t => t.endsWith(':00'));
const TIMELINE_START = 9;
const TIMELINE_END = 20;
const TOTAL_MINUTES = (TIMELINE_END - TIMELINE_START) * 60;

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return (h - TIMELINE_START) * 60 + m;
}

interface RoomReservationTimelineProps {
  rooms: Array<{
    id: string;
    name: string;
  }>;
  reservations: Array<{
    id: string;
    roomId: string;
    start: string;
    end: string;
    attendees: number;
    equipment: string[];
  }>;
}

/**
 * TODO: 내부 추상화 레벨 점검
 */
export function RoomReservationTimeline({ rooms, reservations }: RoomReservationTimelineProps) {
  const [activeReservation, setActiveReservation] = useState<string | null>(null);

  return (
    <div
      css={css`
        background: ${colors.grey50};
        border-radius: 14px;
        padding: 16px;
      `}
    >
      <TimelineHeader hourLabels={HOUR_LABELS} totalMinutes={TOTAL_MINUTES} />

      {/* 회의실별 타임라인 */}
      {rooms.map((room, index) => {
        const roomReservations = reservations.filter(r => r.roomId === room.id);
        return (
          <div
            key={room.id}
            css={css`
              display: flex;
              align-items: center;
              height: 32px;
              ${index > 0 && 'margin-top: 4px;'}
            `}
          >
            <RoomLabel name={room.name} />

            {/* 타임라인 바 */}
            <div
              css={css`
                flex: 1;
                height: 24px;
                background: ${colors.white};
                border-radius: 6px;
                position: relative;
                overflow: visible;
              `}
            >
              {roomReservations.map(res => (
                <ReservationBlock
                  key={res.id}
                  reservation={res}
                  roomName={room.name}
                  isActive={activeReservation === res.id}
                  onClick={() => setActiveReservation(activeReservation === res.id ? null : res.id)}
                  totalMinutes={TOTAL_MINUTES}
                  equipmentLabels={EQUIPMENT_LABELS}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
