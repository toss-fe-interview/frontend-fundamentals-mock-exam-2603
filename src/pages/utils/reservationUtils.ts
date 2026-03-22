import { Room } from 'pages/remotes';

export function getRoomName(roomId: string, rooms: Room[]): string {
  return rooms.find(r => r.id === roomId)?.name ?? roomId;
}
