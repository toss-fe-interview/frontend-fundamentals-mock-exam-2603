import { Reservation, Room } from '../../model';
import { dateUtils, equipmentUtils } from '../../lib';
import { useState } from 'react';

const TIMELINE_START = 9;
const TIMELINE_END = 20;
const HOUR_LABELS = dateUtils.getTimeSlots({ startH: 9, endH: 20, onlyHourLabel: true });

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
      timeBlocks: roomReservations.map(reservation => {
        const startTimeN = dateUtils.stringTimeToMinutes(reservation.start, TIMELINE_START);
        const endTimeN = dateUtils.stringTimeToMinutes(reservation.end, TIMELINE_START);
        const left = getRatioTimeLine(startTimeN, TOTAL_MINUTES);
        const width = getRatioTimeLine(endTimeN - startTimeN, TOTAL_MINUTES);
        return {
          id: reservation.id,
          left,
          width,
          label: `${room.name} ${reservation.start}-${reservation.end} 예약 상세`,
          isActive: activeReservation === reservation.id,
          handleClick: () => handleClickTimeBlock(reservation.id),
          tooltipContent: (
            <>
              <div>
                {reservation.start} ~ {reservation.end}
              </div>
              <div>{reservation.attendees}명</div>
              <div>{reservation.equipment.map(e => equipmentUtils.EQUIPMENT_LABELS[e]).join(', ')}</div>
            </>
          ),
        };
      }),
    };
  });

  const timeLabels = HOUR_LABELS.map(t => {
    const left = getRatioTimeLine(dateUtils.stringTimeToMinutes(t, TIMELINE_START), TOTAL_MINUTES);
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

function getRatioTimeLine(time: number, totalMinutes: number): number {
  return (time / totalMinutes) * 100;
}
