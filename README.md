# 토스 Frontend Developer 면접 과제 🔥

## Getting started

```sh
yarn start
```

## Testing

아래 명령어로 더미 데이터에 기반한 구현을 테스트할 수 있습니다.

```sh
yarn test
```

---

# 기능 확장 가능성 검토

## 예약 현황 보기 페이지

- 날짜 선택 - 일단위가 아닌 주/월 단위 범위로 바뀔 경우 - 예약 현황 한칸 단위가 바뀔 수 있음
- 내 예약 현황 - [수정] 기능 추가될 수도
- 이벤트 로깅 가능성 (비즈니스 로직 해치지 않도록)

## 예약하기 페이지

- 예약 조건 - 각종 필터 조건 변동; 시간 범위 변동, 선호층(복수 선택)

# 고민했던 내용

- 어려운 architecture 대신 MVVM simple layer로 시작
- 큼직한 UI 디렉토리를 만들고, 그 외에는 디자인 시스템 컴포넌트로 간주
  - '회의실'이라는 같은 domain data를 가지고, MyRoomBookingList(내 예약)로 혹은 RoomBookingList(예약가능 회의실) 각기 다른 UI로 표현될 수 있다.
