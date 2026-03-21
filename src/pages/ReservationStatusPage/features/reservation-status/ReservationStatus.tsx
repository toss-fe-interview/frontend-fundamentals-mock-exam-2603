import React, { useEffect, useState } from 'react';
import { Spacing, Text } from '_tosslib/components';
import { css } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';
import { HOUR_LABELS, TOTAL_MINUTES } from '_tosslib/constants/time';
import { timeToMinutes } from '_tosslib/utils/time-utils';
import { reservations as fallbackReservations, rooms } from '_tosslib/server/data/rooms';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getReservations, Reservation } from 'pages/remotes';
import TimeLineByRoom from 'pages/ReservationStatusPage/features/reservation-status/TimeLineByRoom';

interface ReservationStatusTimeLineProps {
  date: string;
}

const getFallbackReservationsByDate = (date: string) =>
  fallbackReservations.filter(reservation => reservation.date === date);

const ReservationStatus = ({ date }: ReservationStatusTimeLineProps) => {
  const [activeReservation, setActiveReservation] = useState<string | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    return () => {
      queryClient.cancelQueries(['reservations', date]);
    };
  }, [date, queryClient]);

  const { data: reservations = getFallbackReservationsByDate(date) } = useQuery(
    ['reservations', date],
    async () => {
      try {
        return await getReservations(date);
      } catch {
        return queryClient.getQueryData<Reservation[]>(['reservations', date]) ?? getFallbackReservationsByDate(date);
      }
    },
    {
      enabled: !!date,
    }
  );

  return (
    <div
      css={css`
        padding: 0 24px;
      `}
    >
      <Text typography="t5" fontWeight="bold" color={colors.grey900}>
        예약 현황
      </Text>
      <Spacing size={16} />

      <div
        css={css`
          background: ${colors.grey50};
          border-radius: 14px;
          padding: 16px;
        `}
      >
        {/* 시간 헤더 */}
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
            {HOUR_LABELS.map(t => {
              const left = (timeToMinutes(t) / TOTAL_MINUTES) * 100;
              return (
                <Text
                  key={t}
                  typography="t7"
                  fontWeight="regular"
                  color={colors.grey400}
                  css={css`
                    position: absolute;
                    left: ${left}%;
                    transform: translateX(-50%);
                    font-size: 10px;
                    letter-spacing: -0.3px;
                  `}
                >
                  {t.slice(0, 2)}
                </Text>
              );
            })}
          </div>
        </div>

        {/* 회의실별 타임라인 */}
        {rooms.map((room: { id: string; name: string }, index: number) => (
          <TimeLineByRoom
            key={room.id}
            room={room}
            reservations={reservations}
            setActiveReservation={setActiveReservation}
            activeReservation={activeReservation}
            index={index}
          />
        ))}
      </div>
    </div>
  );
};

export default ReservationStatus;
