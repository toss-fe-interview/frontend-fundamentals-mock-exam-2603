export type Equipment = 'tv' | 'whiteboard' | 'video' | 'speaker';

export interface RoomDto {
  /** 회의실 ID */
  id: string;
  /** 회의실 이름 */
  name: string;
  /** 층수 */
  floor: number;
  /** 수용 인원 */
  capacity: number;
  /** 구비 장비 목록 */
  equipment: Equipment[];
}

export type FetchRoomsResponse = RoomDto[];
