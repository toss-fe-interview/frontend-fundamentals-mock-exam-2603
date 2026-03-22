## 데이터 모델링

entity

room
reservation: room in reservation

derived entities

rooms
reservations
reservations by date
my reservations

model

- create reservation
- delete reservation

## 개선 방안

- 동일한 resource를 가져오기 위해 매번 별도의 useQuery를 호출하고 있는데, queryKey를 각각 별도의 string literal로 관리하게 되어버려 변경점이 늘어난다. 실수하기도 쉽다. 따라서 queryKey를 반환하는 함수들을 정의하고, useQuery = use[ResourceName]으로 추상화한다.

  - getRooms + useQuery => useRooms
  - getReservations + useQuery => useReservations

  - 해당 query를 별도 파일에 저장하고, 재사용
  - mutation에서도 쿼리 키를 재사용

- 재사용되는 상수를 여러번 정의하면 변경점이 늘어나고, 컴포넌트 앞부분에 위치하면 UI 로직을 읽기가 힘들어진다.

  - time.ts와 equipment.ts라는 두 카테고리로 상수를 분류하여 재사용

- 각 영역별로 보여줘야하는 UI가 달라 이름을 붙이는 것이 구분이 쉬울 것이다. 예를 들어 reservations query, activeReservation과 같은 로직은 예약 현황 영역에서만 사용 중이므로 컴포넌트로 분리하는 게 가독성을 올릴 것이다.

  - ReservationStatusPage에서 예약 현황에 해당하는 element는 ReservationTimelineSection으로, 내 예약에 해당하는 element는 MyReservationSection으로 따로 분리한다.
