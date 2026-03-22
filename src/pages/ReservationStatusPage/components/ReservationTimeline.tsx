import { css } from '@emotion/react';
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Spacing, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { roomQuery } from 'queries/room.query';
import { reservationQuery } from 'queries/reservation.query';
import type { ReservationDto } from 'models/reservation.dto';
import { EQUIPMENT_LABELS } from 'constants/equipment';
import { TOTAL_MINUTES, timeToMinutes } from 'constants/time';
import { groupBy } from 'es-toolkit';

interface Props {
  title: string;
  date: string;
}

export function ReservationTimeline({ title, date }: Props) {
  const { data: rooms = [] } = useQuery(roomQuery.list());
  const { data: reservations = [] } = useQuery(reservationQuery.list({ date }));

  const reservationsByRoom = useMemo(() => groupBy(reservations, reservation => reservation.roomId), [reservations]);

  return (
    <div
      css={css`
        padding: 0 24px;
      `}
    >
      <Text typography="t5" fontWeight="bold" color={colors.grey900}>
        {title}
      </Text>
      <Spacing size={16} />

      <div
        css={css`
          background: ${colors.grey50};
          border-radius: 14px;
          padding: 16px;
        `}
      >
        <TimelineHeader start={9} end={20} />
        <div
          css={css`
            display: flex;
            flex-direction: column;
            gap: 4px;
          `}
        >
          {rooms.map(room => (
            <ReservationRow key={room.id} roomName={room.name} timeBlocks={reservationsByRoom[room.id] ?? []} />
          ))}
        </div>
      </div>
    </div>
  );
}

interface TimelineHeaderProps {
  start: number;
  end: number;
}

function TimelineHeader({ start, end }: TimelineHeaderProps) {
  const hours = Array.from({ length: end - start + 1 }, (_, index) => start + index);

  return (
    <div
      css={css`
        display: flex;
        align-items: flex-end;
        margin-bottom: 8px;
      `}
    >
      <div
        css={css`
          width: 80px;
          flex-shrink: 0;
          padding-right: 8px;
        `}
      />
      <div
        css={css`
          flex: 1;
          position: relative;
          height: 18px;
        `}
      >
        {hours.map(hour => {
          const hourString = `${String(hour).padStart(2, '0')}:00`;
          return (
            <Text
              key={hour}
              typography="t7"
              fontWeight="regular"
              color={colors.grey400}
              css={css`
                position: absolute;
                left: ${toTimelinePosition(hourString)}%;
                transform: translateX(-50%);
                font-size: 10px;
                letter-spacing: -0.3px;
              `}
            >
              {String(hour).padStart(2, '0')}
            </Text>
          );
        })}
      </div>
    </div>
  );
}

interface ReservationRowProps {
  roomName: string;
  timeBlocks: ReservationDto[];
}

function ReservationRow({ roomName, timeBlocks }: ReservationRowProps) {
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <div
      css={css`
        display: flex;
        align-items: center;
        height: 32px;
      `}
    >
      <div
        css={css`
          width: 80px;
          flex-shrink: 0;
          padding-right: 8px;
        `}
      >
        <Text
          typography="t7"
          fontWeight="medium"
          color={colors.grey700}
          ellipsisAfterLines={1}
          css={css`
            font-size: 12px;
          `}
        >
          {roomName}
        </Text>
      </div>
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
        {timeBlocks.map(reservation => {
          const left = toTimelinePosition(reservation.start);
          const width = toTimelinePosition(reservation.end) - toTimelinePosition(reservation.start);
          const isActive = activeId === reservation.id;

          return (
            <div
              key={reservation.id}
              css={css`
                position: absolute;
                left: ${left}%;
                width: ${width}%;
                height: 100%;
              `}
            >
              <div
                role="button"
                aria-label={`${roomName} ${reservation.start}-${reservation.end} 예약 상세`}
                onClick={() => setActiveId(isActive ? null : reservation.id)}
                css={css`
                  width: 100%;
                  height: 100%;
                  background: ${colors.blue400};
                  border-radius: 4px;
                  opacity: ${isActive ? 1 : 0.75};
                  cursor: pointer;
                  transition: opacity 0.15s;
                  &:hover {
                    opacity: 1;
                  }
                `}
              />
              {/* TODO: Tooltip 컴포넌트 로 정의 */}
              {isActive && (
                <div
                  role="tooltip"
                  css={css`
                    position: absolute;
                    top: 100%;
                    left: 50%;
                    transform: translateX(-50%);
                    margin-top: 6px;
                    background: ${colors.grey900};
                    color: ${colors.white};
                    padding: 8px 12px;
                    border-radius: 8px;
                    font-size: 12px;
                    white-space: nowrap;
                    z-index: 10;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
                    line-height: 1.6;
                  `}
                >
                  <div>
                    {reservation.start} ~ {reservation.end}
                  </div>
                  <div>{reservation.attendees}명</div>
                  {reservation.equipment.length > 0 && (
                    <div>{reservation.equipment.map(equipment => EQUIPMENT_LABELS[equipment]).join(', ')}</div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * @note 타임라인(09:00~20:00) 내에서 해당 시간의 위치를 퍼센트로 반환합니다
 * @example toTimelinePosition("09:00") → 0%  (맨 왼쪽)
 * @example toTimelinePosition("14:30") → 50% (중앙)
 * @example toTimelinePosition("20:00") → 100% (맨 오른쪽)
 */
function toTimelinePosition(time: string): number {
  // 09:00 기준 경과 분 / 전체 분(660분) × 100
  return (timeToMinutes(time) / TOTAL_MINUTES) * 100;
}
