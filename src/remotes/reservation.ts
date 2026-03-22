import { http } from 'pages/http';
import type {
  FetchReservationsParams,
  FetchReservationsResponse,
  FetchMyReservationsResponse,
  PostReservationParams,
  PostReservationResponse,
  DeleteReservationParams,
  DeleteReservationResponse,
} from 'models/reservation.dto';

export function fetchReservations(params: FetchReservationsParams) {
  return http.get<FetchReservationsResponse>(`/api/reservations?date=${params.date}`);
}

export function postReservation(data: PostReservationParams) {
  return http.post<PostReservationParams, PostReservationResponse>(
    '/api/reservations',
    data
  );
}

export function fetchMyReservations() {
  return http.get<FetchMyReservationsResponse>('/api/my-reservations');
}

export function deleteReservation(params: DeleteReservationParams) {
  return http.delete<DeleteReservationResponse>(`/api/reservations/${params.id}`);
}
