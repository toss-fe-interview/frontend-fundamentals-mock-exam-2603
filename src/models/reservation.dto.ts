import type { Equipment } from 'models/room.dto';

export interface ReservationDto {
  /** 예약 ID */
  id: string;
  /** 회의실 ID */
  roomId: string;
  /** 예약 날짜 */
  date: string;
  /** 시작 시간 */
  start: string;
  /** 종료 시간 */
  end: string;
  /** 참석 인원 */
  attendees: number;
  /** 필요 장비 목록 */
  equipment: Equipment[];
}

export interface FetchReservationsParams {
  /** 조회 날짜 */
  date: string;
}

export type FetchReservationsResponse = ReservationDto[];

export type FetchMyReservationsResponse = ReservationDto[];

export interface PostReservationParams {
  /** 회의실 ID */
  roomId: string;
  /** 예약 날짜 */
  date: string;
  /** 시작 시간 */
  start: string;
  /** 종료 시간 */
  end: string;
  /** 참석 인원 */
  attendees: number;
  /** 필요 장비 목록 */
  equipment: Equipment[];
}

interface PostReservationSuccess {
  /** 성공 여부 */
  ok: true;
  /** 생성된 예약 정보 */
  reservation: ReservationDto;
}

interface PostReservationFailure {
  /** 성공 여부 */
  ok: false;
  /** 에러 코드 */
  code: 'CONFLICT' | 'INVALID' | 'NOT_FOUND';
  /** 에러 메시지 */
  message: string;
}

// TODO: 성공/실패 전역 API 정의?
export type PostReservationResponse =
  | PostReservationSuccess
  | PostReservationFailure;

export interface DeleteReservationParams {
  /** 예약 ID */
  id: string;
}

export interface DeleteReservationResponse {
  /** 삭제 성공 여부 */
  ok: true;
}
