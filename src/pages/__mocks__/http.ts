import { rooms, reservations as initialReservations, myReservations as initialMyReservations } from '_tosslib/server/data/rooms';
import { Reservation } from '_tosslib/server/types';
import { v4 as uuidv4 } from 'uuid';

let reservations = [...initialReservations];
let myReservations = [...initialMyReservations];

export function __resetMockData() {
  reservations = [...initialReservations];
  myReservations = [...initialMyReservations];
}

function route(method: string, url: string, body?: any): any {
  // GET /api/rooms
  if (method === 'GET' && url.startsWith('/api/rooms')) {
    return rooms;
  }

  // GET /api/reservations?date=...
  if (method === 'GET' && url.startsWith('/api/reservations?')) {
    const params = new URLSearchParams(url.split('?')[1]);
    const date = params.get('date');
    if (!date) throw { response: { status: 400, data: { message: 'date parameter is required' } } };
    return reservations.filter(r => r.date === date);
  }

  // POST /api/reservations
  if (method === 'POST' && url === '/api/reservations') {
    const { roomId, date, start, end, attendees, equipment } = body?.data ?? body ?? {};

    const room = rooms.find(r => r.id === roomId);
    if (!room) {
      const error: any = new Error('회의실을 찾을 수 없습니다.');
      error.response = { status: 404, data: { ok: false, code: 'NOT_FOUND', message: '회의실을 찾을 수 없습니다.' } };
      error.isAxiosError = true;
      throw error;
    }

    if (!start || !end || start >= end) {
      const error: any = new Error('유효하지 않은 시간입니다.');
      error.response = { status: 400, data: { ok: false, code: 'INVALID', message: '유효하지 않은 시간입니다.' } };
      error.isAxiosError = true;
      throw error;
    }

    const hasConflict = reservations.some(
      r => r.roomId === roomId && r.date === date && r.start < end && r.end > start
    );
    if (hasConflict) {
      const error: any = new Error('해당 시간에 이미 예약이 있습니다.');
      error.response = { status: 409, data: { ok: false, code: 'CONFLICT', message: '해당 시간에 이미 예약이 있습니다.' } };
      error.isAxiosError = true;
      throw error;
    }

    const newReservation: Reservation = {
      id: uuidv4(),
      roomId, date, start, end, attendees,
      equipment: equipment || [],
    };
    reservations.push(newReservation);
    myReservations.push(newReservation);
    return { ok: true, reservation: newReservation };
  }

  // GET /api/my-reservations
  if (method === 'GET' && url === '/api/my-reservations') {
    return myReservations;
  }

  // DELETE /api/reservations/:id
  if (method === 'DELETE' && url.startsWith('/api/reservations/')) {
    const id = url.split('/api/reservations/')[1];
    const index = reservations.findIndex(r => r.id === id);
    if (index === -1) throw { response: { status: 404, data: { ok: false } } };
    reservations.splice(index, 1);
    myReservations = myReservations.filter(r => r.id !== id);
    return { ok: true };
  }

  throw new Error(`Unhandled request: ${method} ${url}`);
}

export const http = {
  get: function get<Response = unknown>(url: string): Promise<Response> {
    return Promise.resolve().then(() => route('GET', url) as Response);
  },
  post: function post<Request = unknown, Response = unknown>(url: string, data?: Request): Promise<Response> {
    return Promise.resolve().then(() => route('POST', url, data) as Response);
  },
  delete: function del<Response = unknown>(url: string): Promise<Response> {
    return Promise.resolve().then(() => route('DELETE', url) as Response);
  },
};
