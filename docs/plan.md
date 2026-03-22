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
