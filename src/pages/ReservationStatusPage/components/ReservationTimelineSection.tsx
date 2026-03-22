import { css } from '@emotion/react';
import { memo, useMemo } from 'react';
import { Spacing, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { formatEquipmentList } from 'features/reservation/lib/equipment';
import { HOUR_LABELS, getTimelinePositionPercent, getTimelineWidthPercent } from 'features/reservation/lib/timeline';
import { Reservation, Room } from 'features/reservation/types';

interface ReservationTimelineSectionProps {
  rooms: Room[];
  reservationsByRoomId: Record<string, Reservation[]>;
  activeReservationId: string | null;
  onToggleReservation: (reservationId: string) => void;
}

interface PositionedReservation {
  reservation: Reservation;
  left: number;
  width: number;
}

interface ReservationTimelineRowProps {
  room: Room;
  reservations: PositionedReservation[];
  isOffset: boolean;
  activeReservationId: string | null;
  onToggleReservation: (reservationId: string) => void;
}

function rowHasActiveReservation(reservations: PositionedReservation[], reservationId: string | null) {
  if (!reservationId) {
    return false;
  }

  return reservations.some(({ reservation }) => reservation.id === reservationId);
}

const ReservationTimelineRow = memo(
  function ReservationTimelineRow({
    room,
    reservations,
    isOffset,
    activeReservationId,
    onToggleReservation,
  }: ReservationTimelineRowProps) {
    return (
      <div
        css={css`
          display: flex;
          align-items: center;
          height: 32px;
          ${isOffset ? 'margin-top: 4px;' : ''}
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
            {room.name}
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
          {reservations.map(({ reservation, left, width }) => {
            const isActive = activeReservationId === reservation.id;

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
                  aria-label={`${room.name} ${reservation.start}-${reservation.end} 예약 상세`}
                  onClick={() => onToggleReservation(reservation.id)}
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
                    {reservation.equipment.length > 0 && <div>{formatEquipmentList(reservation.equipment, '')}</div>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  },
  (previousProps, nextProps) => {
    if (
      previousProps.room !== nextProps.room ||
      previousProps.reservations !== nextProps.reservations ||
      previousProps.isOffset !== nextProps.isOffset ||
      previousProps.onToggleReservation !== nextProps.onToggleReservation
    ) {
      return false;
    }

    const previousRowHasActiveReservation = rowHasActiveReservation(
      previousProps.reservations,
      previousProps.activeReservationId
    );
    const nextRowHasActiveReservation = rowHasActiveReservation(nextProps.reservations, nextProps.activeReservationId);

    if (!previousRowHasActiveReservation && !nextRowHasActiveReservation) {
      return true;
    }

    return previousProps.activeReservationId === nextProps.activeReservationId;
  }
);

export function ReservationTimelineSection({
  rooms,
  reservationsByRoomId,
  activeReservationId,
  onToggleReservation,
}: ReservationTimelineSectionProps) {
  const positionedReservationsByRoomId = useMemo(() => {
    const nextReservationsByRoomId: Record<string, PositionedReservation[]> = {};

    Object.entries(reservationsByRoomId).forEach(([roomId, roomReservations]) => {
      nextReservationsByRoomId[roomId] = roomReservations.map(reservation => ({
        reservation,
        left: getTimelinePositionPercent(reservation.start),
        width: getTimelineWidthPercent(reservation.start, reservation.end),
      }));
    });

    return nextReservationsByRoomId;
  }, [reservationsByRoomId]);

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
            {HOUR_LABELS.map(time => {
              const left = getTimelinePositionPercent(time);

              return (
                <Text
                  key={time}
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
                  {time.slice(0, 2)}
                </Text>
              );
            })}
          </div>
        </div>

        {rooms.map((room, index) => {
          const roomReservations = positionedReservationsByRoomId[room.id] ?? [];

          return (
            <ReservationTimelineRow
              key={room.id}
              room={room}
              reservations={roomReservations}
              isOffset={index > 0}
              activeReservationId={activeReservationId}
              onToggleReservation={onToggleReservation}
            />
          );
        })}
      </div>
    </div>
  );
}
