# Toss Frontend 모의고사 2회: 회의실 예약

## 들어가기전

```
필자는 평소 디자인 패턴에 관심이 많고 가독성이 좋은 코드를 추구한다.
테스트가 충분한 환경에서 맘껏 실험해보고 리팩토링할 수 있다니, 오랜만에 즐거운 과제였다 🌸
```

## 작업 순서

### 1. [기능 요구사항] 확장 가능성 검토

> 예약 현황 보기 페이지

- 날짜 선택 - 일단위가 아닌 주/월 단위 범위로 바뀔 경우 - 예약 현황 한칸 단위가 바뀔 수 있음
- 내 예약 현황 - [수정] 기능 추가될 수도
  - `RoomBookingPage` [추가][수정] 페이지 한 컴포넌트에서 가능토록
- 이벤트 로깅 가능성 (비즈니스 로직 해치지 않도록)

> 예약하기 페이지

- 예약 조건
  - 기존 조건에서 변경) 시간 범위 변동 (현재 30분), 선호층(복수 선택)
  - 신규 필터 추가

### 2. 리팩토링 방향성

> (내가 정의한) 레이어드 아키텍처  
> `api` → `model`→ `(logic)` → `view-model` → `view`

- prettier, alias 설정
- 초반: model, view 분리
  - api 참고한 model 정의 (Room, Reservation, Equipment)
  - 컴포넌트 분리 (디자인시스템류; 예시로 InputBox, MessageBox, Chip 등)
  - 컴포넌트 분리 (페이지 내 구역별로 큼지막하게)
    - `예약 현황 보기 페이지`: ReservationStatusTimeTable, ReservationStatusMyList
    - `예약하기 페이지`: RoomBookingList
- 후반: api, view-model, logic 분리 (▶️ 3. 고민했던 내용 이어서)
- 마무리:
  - DOM 구조 파악에 가독성을 저해하는 style 코드 하단 상수로 분리
  - 비동기 처리 chaining 방식으로 수정
  - early return 로직 정리
  - TODO, README 정리, 그 외 이것저것

### 3. 고민했던 내용

- `레이어드 아키텍처`를 방향성으로 잡았던 이유:
  - Frontend 코드는 정말 마음만 먹으면 단일 JS파일에 냅다 모든 코드를 넣어도 기능을 만들 수 있다(스타일, JSX 파일도 마찬가지)
  - 하지만 요구사항이나 API가 너무 빈번하게 바뀌고, 단순 '기능 구현'에만 회의감을 느끼던 중 `레이어드 아키텍처`를 알게되었다.
  - 하지만 그 뿐이었다. 단순히 Backend 프레임워크의 유산이라고만 생각했고 Frontend 에는 영 핏이 맞지 않았다.
- 나에게/회사에 맞는 `레이어드 아키텍처` 라면?
  - 그게 약 2년전 일이고, 현재는 아무리 레거시 환경이더라도 최소한 도메인 별로 응집도를 높이려 노력하고 있다.
  - 요즘 추구미 (`remotes` → `model`→ `(logic)` → `view-model` → `view`)
  - 핵심은 외부 변화 (API, 요구사항)으로부터 의존성을 끊는 구조
  - 여전히 헤매는 이유는 그 해 유행하는 아키텍처가 있지만, 도저히 각 이름과 폴더 역할이 혼돈되어 네이밍, 폴더 구조 바꾸다가 시간이 날라가기 때문이다. (💡 질문거리) / 그리고 여전히 회사는 구현 중심 속도전이 중요하기 때문이다.
  - (참고로) 어떤 곳에서는 infrastructure, service, application layer라고 부를 수 있는 layer다.
- `remotes`: axios, query-client 등 외부 호출
- `model` :

  - 이때의 model은 DB의 entity가 아니다. front에서 사용할 도메인 모델이다.
  - 서버 응답값을 그대로 저장하지 않고 필요시 컨버팅될 수 있다. (예로 equipment의 경우 view 에서는 변환된 label만 사용하므로 미리 label 값을 결합해두었다 - `dtoServerEquipmentToModel`)
  - 그리고 이 데이터의 조회/갱신을 위한 repository도 정의되어있다. (예로 `useReservationRepository` - 조회, `useReservationAuthRepository` - 생성, 삭제)
  - 예상질문
    - 왜 `dto ~` 인가요? class 는 아니지만, typescript 타입 정의로 레이어간의 추상화가 이루어져서 (개인적으로) 종종 사용하는 표현이다.
    - `useReservationRepository` / `useReservationAuthRepository` 분리한 이유는? 항상 API 작업에서 골치 아픈게 `권한`, `token주입` 주제였어서 시간이 된다면 2차 작업으로 욕심이 나는 주제이다. 작업한다면 `AuthRepository`를 상속하지 않을가 싶다.
    - equipment api는 없는데요? 왜 정의하셨나요? (🗒️ 2차 작업)
      - 필자도 맨 처음에는, 상수 object로 정의되어있어 처음엔 view-model 각 위치에 중복으로 분리했다. (lib 에도 넣지 않았던 이유는, 각 사용처에서 어떻게 컨버팅해서 사용할지 모르기 때문에)
    - 하지만 반복적인 map convert 과정을 보고, 미리 dto 되는 것이 맞겠다고 판단했다. 또한
    - equipment 도 충분히 server-driven 으로 바뀔 수 있다고 판단해서 상수임에도 repository에서 정의했다. 추후 API가 개발되면 repository layer에서 추가만 하면 OCP를 만족한다.

- `view-model`: `model` 데이터 중 `view`에 사용될 것만 추출 및 가공하여 전달 (단순 가공 위주)

  - 이번 과제의 초석이 되었던 설계 명제(?) ⭐
  - "'회의실'이라는 같은 domain data를 가지고, ReservationStatusMyList(내 예약)로 혹은 RoomBookingList(예약가능 회의실) 각기 다른 UI로 표현될 수 있다"

- `logic`:

  - 대체로 알고 있는 util 하고는 다른 성격의 역할이다. 사실 `view-model`에 넣을까 말까 고민이 많았으나.. 정렬/필터는 핵심 비즈니스 로직이라고 생각되어 우선 layer를 하나 더 정의했다.
  - 사실 `@/domain/reservation/lib` 도 비즈니스 로직이 많이 섞여 있는 듯 하다. 2차 작업으로 여러 format이 가능하도록 일반화해서 `@/common/lib`으로 올릴 수도 있을거 같다. (💡 질문거리) (🗒️ 2차 작업)

- `view`: Props 기반으로 UI 렌더링

  - 절대 상태를 직접 정의하거나 참조해서는 안된다!

### 4. 개발된 추가 기능

- 토스트형 `MessageBox`
  - 맨 처음에는 input validate message 랑 혼돈되어 스타일만 정의된채로 분리
  - 좀 더 살펴보니 대체로 API 응답 처리 UI 같아서 3초 뒤 자동으로 사라지도록 기능이 추가되어 공식 컴포넌트화
- equipment 리스트 추후 API로 내려올 가능성 간주한 (repository 화)

### 5. 끝으로 회고

> 2차 리팩토링 한다면 해보고 싶은거

- API error global 처리 -> `MessageBox` 와 연결
- `AuthRepository`를 상속한 `ReservationAuthRepository`

> 느낀점

- TDD 좋다. 정말로 좋다.. 이 환경에서 마음껏 리팩토링하는 것도 재밌다.
- 오랜만에 React를 사용하며, svelte와 다른 hooks 반가웠음

> 디렉토리 구조

```json
src/
├── app/
│   ├── _styles/
│   ├── provider/
│   ├── App.tsx
│   ├── App.easy.spec.tsx
│   └── App.hard.spec.tsx
├── components/
│   ├── _styles/
│   ├── Chip/
│   ├── ErrorMessage.tsx
│   ├── InputBox.tsx
│   ├── (생략)
│   └── index.ts
├── constants/
│   ├── index.ts
│   └── page-urls.ts
├── domain/
│   └── reservation/
│       ├── api/
│       │   ├── index.ts
│       │   ├── reservation.ts
│       │   └── room.ts
│       ├── lib/
│       │   ├── date.ts
│       │   └── index.ts
│       ├── logic/
│       │   ├── booking-filter.ts
│       │   └── index.ts
│       ├── model/
│       │   ├── equipment.ts
│       │   ├── index.ts
│       │   ├── reservation.ts
│       │   └── room.ts
│       ├── view/
│       │   ├── ReservationStatusMyList/
│       │   │   ├── ResevationStatusMyItem.tsx
│       │   │   ├── _view-model.ts
│       │   │   └── index.tsx
│       │   ├── ReservationStatusTimeTable/
│       │   │   ├── TimeBlock.tsx
│       │   │   ├── _view-model.tsx
│       │   │   └── index.tsx
│       │   ├── RoomBookingList/
│       │   │   ├── RoomBookingItem.tsx
│       │   │   ├── _view-model.ts
│       │   │   └── index.tsx
│       │   ├── Layout.tsx
│       │   └── index.ts
│       └── index.ts
├── pages/
│   ├── ReservationStatusPage/
│   │   └── index.tsx
│   ├── RoomBookingPage/
│   │   ├── index.tsx
│   │   └── useBookingFilterState.ts
│   └── index.tsx
├── remotes/
│   ├── http.ts
│   └── query-client.ts
├── index.tsx
└── vite-env.d.ts

```
