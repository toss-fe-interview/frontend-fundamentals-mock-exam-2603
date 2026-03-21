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
  - TODO: `RoomBookingPage` [추가][수정] 페이지 한 컴포넌트에서 가능토록
- 이벤트 로깅 가능성 (비즈니스 로직 해치지 않도록)

## 예약하기 페이지

- 예약 조건; 각종 필터 조건 변경
  - 기존 조건) 시간 범위 변동, 선호층(복수 선택)
  - 신규 필터 추가

# 고민했던 내용

- 어려운 architecture 대신 MVVM simple layer로 시작
- 큼직한 UI 디렉토리를 만들고, 그 외에는 디자인 시스템 컴포넌트로 간주

  - '회의실'이라는 같은 domain data를 가지고, ReservationStatusMyList(내 예약)로 혹은 RoomBookingList(예약가능 회의실) 각기 다른 UI로 표현될 수 있다.

- 서버(api)로부터 의존성을 끊는 구조로 가고 싶음
  - useQuery 응답값을 바로 view에 뿌려주고 있는 현재 구조에 layer 추가하기
  - 각기 view model 정의 필요
  - model(domain) 부터 정의: `src/pages/remotes` api 명세를 참조해 model 정의
    - 이는 서버 스펙이 크게 바뀌지 않는한 독립성 유지
    - api ->(필요시 dto)-> model -> (view model) -> view props
- equipment의 경우 api가 아닌 상수 object로 정의되어있어 처음엔 constant/util로 분리
  - view-model에도 넣지 않았던 이유는, 각 사용처에서 어떻게 컨버팅해서 사용할지 모르기 때문
  - 하지만 반복적인 map convert 과정을 보고, 미리 dto 되는 것이 맞겠다고 판단
  - 그리고 추후 API로 받을 것을 대비한 (repository로 이동)

# 해보고 싶은거

- error global handle
- useLocation 공부하기

# 느낀점

- TDD 좋다. 정말로 좋다.. 이 환경에서 마음껏 리팩토링하는 것도 재밌다.
- 오랜만에 React를 사용하며, svelte와의 다른 hooks 반가웠음
