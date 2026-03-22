import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { css } from '@emotion/react';
import { Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { timeToMinutes } from 'pages/ReservationStatusPage/utils/timeToMinutes';
import { EQUIPMENT_LABELS, TIMELINE_START, TOTAL_MINUTES } from 'pages/ReservationStatusPage/constants';
import { TimeLineHeader } from './TimeLineHeader';
import { useReservationQueries } from '../../../../api/query/reservation';
import { useRoomsQueries } from '../../../../api/query/room';

type ReservationTimeLineProps = {
  date: string;
};

export const ReservationTimeLine = ({ date }: ReservationTimeLineProps) => {
  const [activeReservation, setActiveReservation] = useState<string | null>(null);
  const { data: rooms = [] } = useQuery(useRoomsQueries.list());
  const { data: reservations = [] } = useQuery(useReservationQueries.byDate(date));

  const handleClickReservation = (id: string) => {
    const isActive = activeReservation === id;
    setActiveReservation(isActive ? null : id);
  };

  return (
    <div
      css={css`
        background: ${colors.grey50};
        border-radius: 14px;
        padding: 16px;
      `}
    >
      <TimeLineHeader />
      {rooms.map((room: { id: string; name: string }, index: number) => {
        const roomReservations = reservations.filter((r: { roomId: string }) => r.roomId === room.id);
        return (
          <div
            key={room.id}
            css={css`
              display: flex;
              align-items: center;
              height: 32px;
              ${index > 0 ? 'margin-top: 4px;' : ''}
            `}
          >
            <RoomName name={room.name} />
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
              {roomReservations.map(
                (res: { id: string; start: string; end: string; attendees: number; equipment: string[] }) => {
                  return (
                    <RoomReservations
                      key={res.id}
                      {...res}
                      isActive={activeReservation === res.id}
                      onClick={handleClickReservation}
                    />
                  );
                }
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const RoomName = ({ name }: { name: string }) => {
  return (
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
        {name}
      </Text>
    </div>
  );
};

const RoomReservations = ({
  id,
  start,
  end,
  attendees,
  equipment,
  isActive,
  onClick,
}: {
  id: string;
  start: string;
  end: string;
  attendees: number;
  equipment: string[];
  isActive: boolean;
  onClick: (id: string) => void;
}) => {
  const left = (timeToMinutes(start, TIMELINE_START) / TOTAL_MINUTES) * 100;
  const width = ((timeToMinutes(end, TIMELINE_START) - timeToMinutes(start, TIMELINE_START)) / TOTAL_MINUTES) * 100;

  return (
    <div
      key={id}
      css={css`
        position: absolute;
        left: ${left}%;
        width: ${width}%;
        height: 100%;
      `}
    >
      <div
        role="button"
        aria-label={`${name} ${start}-${end} 예약 상세`}
        onClick={() => onClick(id)}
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
      {isActive && <ReservationsDetailTooltip start={start} end={end} attendees={attendees} equipment={equipment} />}
    </div>
  );
};

const ReservationsDetailTooltip = ({
  start,
  end,
  attendees,
  equipment,
}: {
  start: string;
  end: string;
  attendees: number;
  equipment: string[];
}) => {
  return (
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
        {start} ~ {end}
      </div>
      <div>{attendees}명</div>
      {equipment.length > 0 && <div>{equipment.map((e: string) => EQUIPMENT_LABELS[e]).join(', ')}</div>}
    </div>
  );
};
