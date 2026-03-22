import { css } from '@emotion/react';
import { useState } from 'react';
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { Text, Spacing, ListRow, Button } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { roomsQueryOptions } from 'queries/rooms-query-options';
import { reservationsQueryOptions } from 'queries/reservations-query-options';
import { EQUIPMENT_LABELS, HOUR_LABELS, TOTAL_MINUTES, TIMELINE_START } from 'constants/reservation';
import { timeToMinutes } from 'utils/time';
import type { Room } from 'models/room.model';
import type { Reservation } from 'models/reservation.model';
import type { FallbackProps } from 'react-error-boundary';

interface TimelineProps {
  date: string;
}

export function Timeline({ date }: TimelineProps) {
  const { data: rooms } = useSuspenseQuery(roomsQueryOptions());
  const { data: reservations = [] } = useQuery(reservationsQueryOptions(date));

  return (
    <div css={css`padding: 0 24px;`}>
      <Text typography="t5" fontWeight="bold" color={colors.grey900}>예약 현황</Text>
      <Spacing size={16} />

      <div css={css`background: ${colors.grey50}; border-radius: 14px; padding: 16px;`}>
        <TimelineHeader />
        {rooms.map((room, index) => (
          <Timeline.Row
            key={room.id}
            room={room}
            reservations={reservations.filter(r => r.roomId === room.id)}
            isFirst={index === 0}
          />
        ))}
      </div>
    </div>
  );
}

interface TimelineRowProps {
  room: Room;
  reservations: Reservation[];
  isFirst: boolean;
}

Timeline.Row = function Row({ room, reservations: roomReservations, isFirst }: TimelineRowProps) {
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <div css={css`display: flex; align-items: center; height: 32px; ${!isFirst ? 'margin-top: 4px;' : ''}`}>
      <div css={css`width: 80px; flex-shrink: 0; padding-right: 8px;`}>
        <Text typography="t7" fontWeight="medium" color={colors.grey700} ellipsisAfterLines={1} css={css`font-size: 12px;`}>
          {room.name}
        </Text>
      </div>
      <div css={css`flex: 1; height: 24px; background: ${colors.white}; border-radius: 6px; position: relative; overflow: visible;`}>
        {roomReservations.map(res => (
          <ReservationBlock
            key={res.id}
            reservation={res}
            roomName={room.name}
            isActive={activeId === res.id}
            onToggle={() => setActiveId(activeId === res.id ? null : res.id)}
          />
        ))}
      </div>
    </div>
  );
};

Timeline.Loading = () => (
  <div css={css`padding: 0 24px;`}>
    <Text typography="t5" fontWeight="bold" color={colors.grey900}>예약 현황</Text>
    <Spacing size={16} />
    <Placeholder text="예약 현황을 불러오는 중..." />
  </div>
);

Timeline.Error = ({ error, resetErrorBoundary }: FallbackProps) => {
  const message = error instanceof Error ? error.message : '예약 현황을 불러오는 중 오류가 발생했습니다.';
  return (
    <div css={css`padding: 0 24px;`}>
      <Text typography="t5" fontWeight="bold" color={colors.grey900}>예약 현황</Text>
      <Spacing size={16} />
      <ListRow
        contents={<ListRow.Text2Rows top={message} topProps={{ typography: 't6', color: colors.red500 }} bottom="" bottomProps={{}} />}
        right={<Button size="small" onClick={() => resetErrorBoundary()}>재시도</Button>}
      />
    </div>
  );
};

// 지역 헬퍼 컴포넌트

function TimelineHeader() {
  return (
    <div css={css`display: flex; align-items: flex-end; margin-bottom: 8px;`}>
      <div css={css`width: 80px; flex-shrink: 0; padding-right: 8px;`} />
      <div css={css`flex: 1; position: relative; height: 18px;`}>
        {HOUR_LABELS.map(t => {
          const left = (timeToMinutes(t, TIMELINE_START) / TOTAL_MINUTES) * 100;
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

interface ReservationBlockProps {
  reservation: Reservation;
  roomName: string;
  isActive: boolean;
  onToggle: () => void;
}

function ReservationBlock({ reservation: res, roomName, isActive, onToggle }: ReservationBlockProps) {
  const left = (timeToMinutes(res.start, TIMELINE_START) / TOTAL_MINUTES) * 100;
  const width = ((timeToMinutes(res.end, TIMELINE_START) - timeToMinutes(res.start, TIMELINE_START)) / TOTAL_MINUTES) * 100;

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
      {isActive && <ReservationTooltip reservation={res} />}
    </div>
  );
}

function ReservationTooltip({ reservation: res }: { reservation: Reservation }) {
  return (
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
  );
}

function Placeholder({ text }: { text: string }) {
  return (
    <div css={css`padding: 40px 0; text-align: center; background: ${colors.grey50}; border-radius: 14px;`}>
      <Text typography="t6" color={colors.grey500}>{text}</Text>
    </div>
  );
}
