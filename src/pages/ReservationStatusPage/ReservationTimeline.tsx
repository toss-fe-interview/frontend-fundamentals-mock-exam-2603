import { css } from '@emotion/react';
import { useState } from 'react';
import { useQuery, useQueries } from '@tanstack/react-query';
import { Spacing, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { queryKeys, getRooms, getReservations } from 'pages/remotes';
import type { Room, Reservation, Equipment } from '_tosslib/server/types';
import { useDateParam } from './useDateParam';
import { Loader } from 'components/Loader';
import { ErrorFallback } from 'components/ErrorFallback';

const EQUIPMENT_LABELS: Record<Equipment, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

const TIMELINE_START = 9;
const TIMELINE_END = 20;
const TOTAL_MINUTES = (TIMELINE_END - TIMELINE_START) * 60;

const HOUR_LABELS: string[] = [];
for (let h = TIMELINE_START; h <= TIMELINE_END; h++) {
  HOUR_LABELS.push(`${String(h).padStart(2, '0')}:00`);
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return (h - TIMELINE_START) * 60 + m;
}

export function ReservationTimeline() {
  return (
    <div css={css`padding: 0 24px;`}>
      <Text typography="t5" fontWeight="bold" color={colors.grey900}>
        예약 현황
      </Text>
      <Spacing size={16} />

      <div css={css`background: ${colors.grey50}; border-radius: 14px; padding: 16px;`}>
        {/* 시간 헤더 */}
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

        <RoomTimelineList />
      </div>
    </div>
  );
}

ReservationTimeline.Loader = Loader;
ReservationTimeline.Error = ErrorFallback;

function RoomTimelineList() {
  const date = useDateParam();

  const [roomsQuery, reservationsQuery] = useQueries({
    queries: [
      { queryKey: queryKeys.rooms.all, queryFn: getRooms, suspense: true },
      { queryKey: queryKeys.reservations.byDate(date), queryFn: () => getReservations(date), suspense: true },
    ],
  });

  const rooms = roomsQuery.data as Room[];
  const reservations = reservationsQuery.data as Reservation[];

  return (
    <>
      {rooms.map((room, index) => (
        <RoomTimelineRow key={room.id} room={room} index={index} />
      ))}
    </>
  );
}

function RoomTimelineRow({ room, index }: { room: Room; index: number }) {
  const date = useDateParam();
  const { data } = useQuery({ queryKey: queryKeys.reservations.byDate(date), queryFn: () => getReservations(date), suspense: true }) as { data: Reservation[] };
  const reservations = data.filter(r => r.roomId === room.id);
  return (
    <div css={css`display: flex; align-items: center; height: 32px; ${index > 0 ? 'margin-top: 4px;' : ''}`}>
      <div css={css`width: 80px; flex-shrink: 0; padding-right: 8px;`}>
        <Text typography="t7" fontWeight="medium" color={colors.grey700} ellipsisAfterLines={1}
          css={css`font-size: 12px;`}
        >
          {room.name}
        </Text>
      </div>
      <div css={css`flex: 1; height: 24px; background: ${colors.white}; border-radius: 6px; position: relative; overflow: visible;`}>
        {reservations.map(res => (
          <ReservationBlock key={res.id} reservation={res} roomName={room.name} />
        ))}
      </div>
    </div>
  );
}

function ReservationBlock({ reservation, roomName }: { reservation: Reservation; roomName: string }) {
  const [isActive, setIsActive] = useState(false);

  const left = (timeToMinutes(reservation.start) / TOTAL_MINUTES) * 100;
  const width = ((timeToMinutes(reservation.end) - timeToMinutes(reservation.start)) / TOTAL_MINUTES) * 100;

  return (
    <div css={css`position: absolute; left: ${left}%; width: ${width}%; height: 100%;`}>
      <div
        role="button"
        aria-label={`${roomName} ${reservation.start}-${reservation.end} 예약 상세`}
        onClick={() => setIsActive(prev => !prev)}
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
          <div>{reservation.start} ~ {reservation.end}</div>
          <div>{reservation.attendees}명</div>
          {reservation.equipment.length > 0 && (
            <div>{reservation.equipment.map(e => EQUIPMENT_LABELS[e]).join(', ')}</div>
          )}
        </div>
      )}
    </div>
  );
}
