import { Reservation, Room } from '@/domain/reservation';
import { useState } from 'react';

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
// const TOTAL_MINUTES = (TIMELINE_END - TIMELINE_START) * 60;

const EQUIPMENT_LABELS: Record<string, string> = {
  // TODO: 중복 해결
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

export type TimeBlockProps = {
  id: string;
  left: number;
  width: number;
  isActive: boolean;
  label: string;
  handleClick: () => void;
  tooltipContent: React.ReactNode;
};

export type TimelineProps = {
  id: string;
  roomName: string;
  timeBlocks: TimeBlockProps[];
};

type TimeTableProps = {
  timeLabels: { xPos: number; label: string }[]; // TODO: 좀 더 추상화 필요
  timelines: TimelineProps[];
};

export type ReservationStatusTimeTableViewModelParams = {
  rooms: Room[];
  reservations: Reservation[];
};

export function useReservationStatusTimeTableViewModel(
  params: ReservationStatusTimeTableViewModelParams
): TimeTableProps {
  const { rooms, reservations } = params;
  const TOTAL_MINUTES = (TIMELINE_END - TIMELINE_START) * 60;

  const [activeReservation, setActiveReservation] = useState<string | null>(null);
  const handleClickTimeBlock = (id: string) => {
    setActiveReservation(activeReservation === id ? null : id);
  };
  const timelines = rooms.map(room => {
    const roomReservations = reservations.filter(reservation => reservation.roomId === room.id);
    return {
      id: room.id,
      roomName: room.name,
      timeBlocks: roomReservations.map(reservation => ({
        id: reservation.id,
        left: (timeToMinutes(reservation.start) / TOTAL_MINUTES) * 100,
        width: ((timeToMinutes(reservation.end) - timeToMinutes(reservation.start)) / TOTAL_MINUTES) * 100,
        label: `${room.name} ${reservation.start}-${reservation.end} 예약 상세`,
        isActive: activeReservation === reservation.id,
        handleClick: () => handleClickTimeBlock(reservation.id),
        tooltipContent: (
          <>
            <div>
              {reservation.start} ~ {reservation.end}
            </div>
            <div>{reservation.attendees}명</div>
            <div>{reservation.equipment.map(e => EQUIPMENT_LABELS[e]).join(', ')}</div>
          </>
        ),
      })),
    };
  });
  const timeLabels = HOUR_LABELS.map(t => {
    const left = (timeToMinutes(t) / TOTAL_MINUTES) * 100;
    return {
      xPos: left,
      label: t.slice(0, 2),
    };
  });
  return {
    timeLabels,
    timelines,
  };
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return (h - TIMELINE_START) * 60 + m;
}
