import { Equipment, Reservation, Room } from '_tosslib/server/types';

import {
  ALL_EQUIPMENT,
  SLOT_INTERVAL_MINUTES,
  TIMELINE_END_HOUR,
  TIMELINE_START_HOUR,
} from 'pages/reservation/constants';
import { BookingFilter } from 'pages/reservation/types';

export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function getTodayDateString(): string {
  return formatDate(new Date());
}

export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function createTimeSlots(
  startHour = TIMELINE_START_HOUR,
  endHour = TIMELINE_END_HOUR,
  intervalMinutes = SLOT_INTERVAL_MINUTES
): string[] {
  const startMinutes = startHour * 60;
  const endMinutes = endHour * 60;
  const slots: string[] = [];

  for (let current = startMinutes; current <= endMinutes; current += intervalMinutes) {
    const hours = Math.floor(current / 60);
    const minutes = current % 60;
    slots.push(`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`);
  }

  return slots;
}

export const TIME_SLOTS = createTimeSlots();
export const START_TIME_OPTIONS = TIME_SLOTS.slice(0, -1);
export const END_TIME_OPTIONS = TIME_SLOTS.slice(1);
export const HOUR_LABELS = TIME_SLOTS.filter(time => time.endsWith(':00'));
export const TOTAL_TIMELINE_MINUTES = (TIMELINE_END_HOUR - TIMELINE_START_HOUR) * 60;

export function getTimelineOffsetPercent(time: string): number {
  return ((timeToMinutes(time) - TIMELINE_START_HOUR * 60) / TOTAL_TIMELINE_MINUTES) * 100;
}

export function getDurationPercent(start: string, end: string): number {
  return ((timeToMinutes(end) - timeToMinutes(start)) / TOTAL_TIMELINE_MINUTES) * 100;
}

export function createDefaultBookingFilter(overrides?: Partial<BookingFilter>): BookingFilter {
  return {
    date: getTodayDateString(),
    startTime: '',
    endTime: '',
    attendees: 1,
    equipment: [],
    preferredFloor: null,
    ...overrides,
  };
}

export function validateBookingFilter(filter: BookingFilter): string | null {
  if (!filter.date) {
    return '날짜를 선택해주세요.';
  }

  if (filter.attendees < 1) {
    return '참석 인원은 1명 이상이어야 합니다.';
  }

  if (!filter.startTime || !filter.endTime) {
    return null;
  }

  if (timeToMinutes(filter.endTime) <= timeToMinutes(filter.startTime)) {
    return '종료 시간은 시작 시간보다 늦어야 합니다.';
  }

  return null;
}

interface ReservationConflictParams {
  reservations: Reservation[];
  roomId: string;
  date: string;
  start: string;
  end: string;
}

export function hasReservationConflict({
  reservations,
  roomId,
  date,
  start,
  end,
}: ReservationConflictParams): boolean {
  const startMinutes = timeToMinutes(start);
  const endMinutes = timeToMinutes(end);

  return reservations.some(reservation => {
    if (reservation.roomId !== roomId || reservation.date !== date) {
      return false;
    }

    const reservationStart = timeToMinutes(reservation.start);
    const reservationEnd = timeToMinutes(reservation.end);

    return reservationStart < endMinutes && reservationEnd > startMinutes;
  });
}

interface AvailableRoomsParams {
  rooms: Room[];
  reservations: Reservation[];
  filter: BookingFilter;
}

export function getAvailableRooms({ rooms, reservations, filter }: AvailableRoomsParams): Room[] {
  return rooms
    .filter(room => {
      if (room.capacity < filter.attendees) {
        return false;
      }

      if (!filter.equipment.every(equipment => room.equipment.includes(equipment))) {
        return false;
      }

      if (filter.preferredFloor !== null && room.floor !== filter.preferredFloor) {
        return false;
      }

      return !hasReservationConflict({
        reservations,
        roomId: room.id,
        date: filter.date,
        start: filter.startTime,
        end: filter.endTime,
      });
    })
    .sort((left, right) => {
      if (left.floor !== right.floor) {
        return left.floor - right.floor;
      }

      return left.name.localeCompare(right.name);
    });
}

export function getAvailableFloors(rooms: Room[]): number[] {
  return [...new Set(rooms.map(room => room.floor))].sort((left, right) => left - right);
}

function parsePositiveInteger(value: string | null): number | null {
  if (!value) {
    return null;
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return null;
  }

  return parsed;
}

function isEquipment(value: string): value is Equipment {
  return (ALL_EQUIPMENT as string[]).includes(value);
}

export function parseBookingSearchParams(searchParams: URLSearchParams): BookingFilter {
  const attendees = parsePositiveInteger(searchParams.get('attendees'));
  const floor = parsePositiveInteger(searchParams.get('floor'));
  const equipment = (searchParams.get('equipment') ?? '')
    .split(',')
    .map(value => value.trim())
    .filter(isEquipment);

  return createDefaultBookingFilter({
    date: searchParams.get('date') ?? getTodayDateString(),
    startTime: searchParams.get('startTime') || '',
    endTime: searchParams.get('endTime') || '',
    attendees: attendees ?? 1,
    equipment,
    preferredFloor: floor ?? null,
  });
}

export function buildBookingSearchParams(filter: BookingFilter): URLSearchParams {
  const searchParams = new URLSearchParams();

  searchParams.set('date', filter.date);

  if (filter.startTime) {
    searchParams.set('startTime', filter.startTime);
  }

  if (filter.endTime) {
    searchParams.set('endTime', filter.endTime);
  }

  if (filter.attendees > 1) {
    searchParams.set('attendees', String(filter.attendees));
  }

  if (filter.equipment.length > 0) {
    searchParams.set('equipment', filter.equipment.join(','));
  }

  if (filter.preferredFloor !== null) {
    searchParams.set('floor', String(filter.preferredFloor));
  }

  return searchParams;
}
