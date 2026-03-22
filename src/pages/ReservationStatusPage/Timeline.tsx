import { css } from '@emotion/react';
import { useState } from 'react';
import { Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';

const EQUIPMENT_LABELS: Record<string, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

const TIME_SLOTS: string[] = [];
for (let h = 9; h <= 20; h++) {
  TIME_SLOTS.push(`${String(h).padStart(2, '0')}:00`);
  if (h < 20) TIME_SLOTS.push(`${String(h).padStart(2, '0')}:30`);
}

const HOUR_LABELS = TIME_SLOTS.filter(t => t.endsWith(':00'));
const TIMELINE_START = 9;
const TIMELINE_END = 20;
const TOTAL_MINUTES = (TIMELINE_END - TIMELINE_START) * 60;

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return (h - TIMELINE_START) * 60 + m;
}

interface Reservation {
  id: string;
  roomId: string;
  start: string;
  end: string;
  attendees: number;
  equipment: string[];
}

interface Room {
  id: string;
  name: string;
}

interface Props {
  rooms: Room[];
  reservations: Reservation[];
}

export function Timeline({ rooms, reservations }: Props) {
  const [activeReservationId, setActiveReservationId] = useState<string | null>(null);

  return (
    <div css={css`padding: 0 24px;`}>
      <Text typography="t5" fontWeight="bold" color={colors.grey900}>
        예약 현황
      </Text>
      <div css={css`margin-top: 16px; background: ${colors.grey50}; border-radius: 14px; padding: 16px;`}>
        <TimelineHeader />
        {rooms.map((room, index) => (
          <TimelineRow
            key={room.id}
            room={room}
            reservations={reservations.filter(r => r.roomId === room.id)}
            activeReservationId={activeReservationId}
            onToggleActive={setActiveReservationId}
            isFirst={index === 0}
          />
        ))}
      </div>
    </div>
  );
}

function TimelineHeader() {
  return (
    <div css={css`display: flex; align-items: flex-end; margin-bottom: 8px;`}>
      <div css={css`width: 80px; flex-shrink: 0; padding-right: 8px;`} />
      <div css={css`flex: 1; position: relative; height: 18px;`}>
        {HOUR_LABELS.map(t => {
          const left = (timeToMinutes(t) / TOTAL_MINUTES) * 100;
          return (
            <Text
              key={t}
              typography="t7"
              fontWeight="regular"
              color={colors.grey400}
              css={css`
                position: absolute; left: ${left}%; transform: translateX(-50%);
                font-size: 10px; letter-spacing: -0.3px;
              `}
            >
              {t.slice(0, 2)}
            </Text>
          );
        })}
      </div>
    </div>
  );
}

interface TimelineRowProps {
  room: Room;
  reservations: Reservation[];
  activeReservationId: string | null;
  onToggleActive: (id: string | null) => void;
  isFirst: boolean;
}

function TimelineRow({ room, reservations, activeReservationId, onToggleActive, isFirst }: TimelineRowProps) {
  return (
    <div
      css={css`display: flex; align-items: center; height: 32px; ${!isFirst ? 'margin-top: 4px;' : ''}`}
    >
      <div css={css`width: 80px; flex-shrink: 0; padding-right: 8px;`}>
        <Text typography="t7" fontWeight="medium" color={colors.grey700} ellipsisAfterLines={1}
          css={css`font-size: 12px;`}
        >
          {room.name}
        </Text>
      </div>
      <div css={css`flex: 1; height: 24px; background: ${colors.white}; border-radius: 6px; position: relative; overflow: visible;`}>
        {reservations.map(res => (
          <ReservationBlock
            key={res.id}
            roomName={room.name}
            reservation={res}
            isActive={activeReservationId === res.id}
            onToggleActive={onToggleActive}
          />
        ))}
      </div>
    </div>
  );
}

interface ReservationBlockProps {
  roomName: string;
  reservation: Reservation;
  isActive: boolean;
  onToggleActive: (id: string | null) => void;
}

function ReservationBlock({ roomName, reservation: res, isActive, onToggleActive }: ReservationBlockProps) {
  const left = (timeToMinutes(res.start) / TOTAL_MINUTES) * 100;
  const width = ((timeToMinutes(res.end) - timeToMinutes(res.start)) / TOTAL_MINUTES) * 100;

  return (
    <div css={css`position: absolute; left: ${left}%; width: ${width}%; height: 100%;`}>
      <div
        role="button"
        aria-label={`${roomName} ${res.start}-${res.end} 예약 상세`}
        onClick={() => onToggleActive(isActive ? null : res.id)}
        css={css`
          width: 100%; height: 100%; background: ${colors.blue400}; border-radius: 4px;
          opacity: ${isActive ? 1 : 0.75}; cursor: pointer; transition: opacity 0.15s;
          &:hover { opacity: 1; }
        `}
      />
      {isActive && (
        <div
          role="tooltip"
          css={css`
            position: absolute; top: 100%; left: 50%; transform: translateX(-50%); margin-top: 6px;
            background: ${colors.grey900}; color: ${colors.white}; padding: 8px 12px;
            border-radius: 8px; font-size: 12px; white-space: nowrap; z-index: 10;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12); line-height: 1.6;
          `}
        >
          <div>{res.start} ~ {res.end}</div>
          <div>{res.attendees}명</div>
          {res.equipment.length > 0 && (
            <div>{res.equipment.map(e => EQUIPMENT_LABELS[e]).join(', ')}</div>
          )}
        </div>
      )}
    </div>
  );
}
