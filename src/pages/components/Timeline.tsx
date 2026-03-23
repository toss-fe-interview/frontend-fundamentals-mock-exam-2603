import { css } from '@emotion/react';
import { useState } from 'react';
import { Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { HOUR_LABELS, TOTAL_MINUTES, EQUIPMENT_LABELS } from 'pages/constants';
import { timeToMinutes } from 'pages/utils';
import { Room, Reservation } from 'pages/types';

interface TimelineProps {
  rooms: Room[];
  reservations: Reservation[];
}

export function Timeline({ rooms, reservations }: TimelineProps) {
  const [activeReservation, setActiveReservation] = useState<string | null>(null);

  return (
    <div css={css`background: ${colors.grey50}; border-radius: 14px; padding: 16px;`}>
      <TimelineHeader />
      {rooms.map((room, index) => (
        <TimelineRow
          key={room.id}
          room={room}
          reservations={reservations.filter(r => r.roomId === room.id)}
          isFirst={index === 0}
          activeReservation={activeReservation}
          onToggle={(id) => setActiveReservation(activeReservation === id ? null : id)}
        />
      ))}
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
  isFirst: boolean;
  activeReservation: string | null;
  onToggle: (id: string) => void;
}

function TimelineRow({ room, reservations, isFirst, activeReservation, onToggle }: TimelineRowProps) {
  return (
    <div css={css`display: flex; align-items: center; height: 32px; ${!isFirst ? 'margin-top: 4px;' : ''}`}>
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
            isActive={activeReservation === res.id}
            onToggle={() => onToggle(res.id)}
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
  onToggle: () => void;
}

function ReservationBlock({ roomName, reservation: res, isActive, onToggle }: ReservationBlockProps) {
  const left = (timeToMinutes(res.start) / TOTAL_MINUTES) * 100;
  const width = ((timeToMinutes(res.end) - timeToMinutes(res.start)) / TOTAL_MINUTES) * 100;

  return (
    <div css={css`position: absolute; left: ${left}%; width: ${width}%; height: 100%;`}>
      <div
        role="button"
        aria-label={`${roomName} ${res.start}-${res.end} 예약 상세`}
        onClick={onToggle}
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
