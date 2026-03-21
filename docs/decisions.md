# 의사결정 기록 (Decision Log)

이 문서는 프로젝트 진행 과정에서 내린 설계/구현 의사결정을 기록합니다.

---

## 작성 규칙

각 결정은 아래 형식으로 기록합니다:

```
### [번호] 제목
- **맥락**: 왜 이 결정이 필요했는가
- **결정**: 무엇을 결정했는가
- **근거**: 왜 이 선택을 했는가
- **대안**: 고려했지만 선택하지 않은 방안 (있다면)
```

---

## 결정 목록

### [001] 공용 상수·유틸 추출 기준: 3곳 이상 사용 시 공통화

- **맥락**: `formatDate`, `EQUIPMENT_LABELS`, `TIME_SLOTS` 등이 여러 파일에 중복 정의되어 있었음. 초기에는 두 페이지에서만 사용하므로 응집도를 우선하여 중복을 허용했으나, 리팩토링 과정에서 3곳 이상으로 사용처가 늘어남
- **결정**: 3곳 이상에서 사용되는 상수·유틸은 공통 모듈로 추출한다
  - `formatDate` → `pages/utils.ts`
  - `EQUIPMENT_LABELS`, `ALL_EQUIPMENT`, `TIME_SLOTS` → `pages/constants.ts`
- **근거**: 사용처가 3곳 이상이면 수정 시 누락 위험이 높아져 중복 비용이 응집도 이점을 초과한다. 또한 `FilterPanel.tsx`에서 비컴포넌트 export로 인한 Vite HMR Fast Refresh 경고도 해소됨
- **대안**: 기존대로 각 파일에 유지 — 응집도는 유지되나 동일 로직 수정 시 여러 파일을 동시에 변경해야 함

### [002] \_tosslib/server/types.ts의 타입을 클라이언트에서 직접 import

- **맥락**: remotes.ts와 페이지 컴포넌트에서 인라인 타입을 사용 중. `_tosslib/server/types.ts`에 `Room`, `Reservation`, `Equipment` 타입이 정의되어 있으나 미사용(죽은 코드)
- **결정**: `_tosslib/server/types.ts`에서 직접 import하여 사용
- **근거**: 프로젝트 규모상 이미 tosslib 컴포넌트를 직접 import하고 있어 레이어 경계 비용 대비 실용적 이득이 큼
- **대안**: `src/pages/types.ts`에 클라이언트 측 타입을 별도 정의하는 방안 — 레이어 분리는 깔끔하지만 현재 규모에서는 과도

### [003] RoomBookingPage 필터 상태를 URL searchParams를 source of truth로 전환

- **맥락**: 기존 코드가 useState와 useSearchParams 양쪽에서 동일 데이터를 관리하며 useEffect로 동기화. 이중 상태 관리로 복잡도 증가, URL 파라미터 파싱 시 type assertion(`as Equipment[]`) 필요
- **결정**: useState를 제거하고 searchParams를 source of truth로 사용. `qs` 라이브러리(이미 설치됨)로 파싱/직렬화 처리. Equipment 등 URL 경계의 타입 검증은 type guard로 수행
- **근거**: 양방향 동기화 제거로 데이터 흐름 단순화, type assertion 대신 런타임 검증으로 타입 안전성 확보
- **대안**: 현재 구조 유지하되 qs로 파싱만 개선 — 최소 변경이지만 이중 상태 문제 미해결

### [004] searchParams vs 내부 state 관리 기준

- **맥락**: RoomBookingPage에서 어떤 데이터를 URL searchParams로, 어떤 데이터를 컴포넌트 내부 state로 관리할지 기준이 필요
- **결정**: "이 URL을 다른 사람이 열었을 때도 같은 값이어야 하는가?"를 기준으로 구분
  - searchParams: 필터 조건 (date, startTime, endTime, attendees, equipment, floor)
  - useState: 일시적 인터랙션 상태 (selectedRoomId, errorMessage)
- **근거**: 필터 조건은 링크 공유 시 동일 화면 재현이 요구사항. 회의실 선택과 에러 메시지는 개인 세션의 일시적 상태

### [005] RoomBookingPage 기능 기준 컴포넌트 분리

- **맥락**: RoomBookingPage가 ~410줄에 필터 파싱, 검증, 룸 필터링, 예약 생성, UI 렌더링을 모두 포함. 페이지에서 정의한 로직을 모든 컴포넌트가 사용하지 않음
- **결정**: 기능 기준으로 분리. 공통 사용이 아닌 로직은 해당 컴포넌트에 co-locate
  - FilterPanel: 필터 입력 UI + 검증 로직
  - AvailableRoomList: 회의실 필터링/정렬 + 선택 UI
  - BookingAction: 예약 확정 + API 호출
  - useFilterParams: URL searchParams 파싱 + 필터 완성 여부 파생값 ([014] 참고)
  - RoomBookingPage: 조합, 공유 상태(selectedRoomId, errorMessage) prop 전달, 필터 완성 여부에 따른 조건부 렌더링 ([015] 참고)
- **근거**: 기존 구조는 하나의 기능을 수정할 때 관련 없는 로직까지 영향 범위에 들어오는 결합도 문제. 기능 기준 분리로 수정 영향 범위를 해당 컴포넌트로 한정

### [006] ReservationStatusPage 기능 기준 컴포넌트 분리

- **맥락**: ReservationStatusPage도 타임라인, 내 예약 목록, 날짜 선택, 메시지 배너 등 여러 기능의 로직이 한 파일에 결합되어 있음
- **결정**: 독립적인 기능 단위로 분리. 단순한 UI(날짜 선택, 메시지 배너, 예약하기 버튼)는 페이지에 유지
  - ReservationTimeline: 타임라인 상수/유틸, rooms·reservations 쿼리, activeReservation 상태
  - MyReservationList: myReservations 쿼리, cancelMutation, rooms 쿼리(이름 조회)
  - ReservationStatusPage: 페이지 셸, date 상태, 메시지 상태, 컴포넌트 조합
- **근거**: [005]와 동일 기준 적용 — 결합도 감소로 수정 영향 범위 한정

### [007] DatePicker 공용 컴포넌트 추출

- **맥락**: ReservationStatusPage와 FilterPanel에서 동일한 날짜 입력 UI(스타일, 구조)가 중복. [001]의 응집도 기준에 따르면 각 페이지에 두는 것이 맞지만, 인라인 `<input type="date">`만으로는 이 요소의 역할이 즉시 드러나지 않음
- **결정**: `src/pages/components/DatePicker.tsx`로 추출하여 양쪽에서 공유
- **근거**: 놀람 최소화 원칙(Principle of Least Astonishment) — 구현체를 보지 않고도 `<DatePicker />`라는 이름만으로 역할을 파악할 수 있어 가독성 향상
- **대안**: [001] 기준대로 각 페이지에 유지 — 응집도는 유지되나, 인라인 input이 날짜 선택기임을 파악하려면 속성까지 읽어야 함

### [008] React 18 + @tanstack/react-query v5 업그레이드 및 Suspense 기반 로딩 처리

- **맥락**: useQuery에서 로딩 상태 처리가 없었고, `data`가 항상 `T | undefined`로 추론되어 불필요한 기본값(`= []`)을 지정해야 했음. react-query v4의 `suspense: true` 옵션으로는 타입 수준에서 `data: T` 보장이 불가
- **결정**: React 17→18, @tanstack/react-query v4→v5로 업그레이드. `useSuspenseQuery`를 사용하여 `data: T`를 타입 수준에서 보장하고, 전역 `<Suspense fallback={<Loader />}>`로 로딩 처리 통합
- **근거**: `useSuspenseQuery`가 `data: T`를 반환하므로 불필요한 기본값 지정 삭제, 로딩 상태를 선언적으로 처리하여 각 컴포넌트에서 로딩 분기를 제거
- **대안**: react-query v4 유지 + `suspense: true` 전역 설정 — 런타임에서는 동일하게 동작하지만 타입 추론이 `T | undefined`로 남아 기본값 제거 불가

### [009] @lukemorales/query-key-factory 도입

- **맥락**: query key가 여러 컴포넌트에 문자열로 흩어져 있어 오타 위험이 있었고, 수동 factory로 `src/pages/queries.ts`를 만들어 해결함. 확장성을 고려하면 계층적 키 관리와 prefix 매칭(`_def`)이 필요해질 수 있음
- **결정**: `@lukemorales/query-key-factory`를 도입하여 `createQueryKeys` + `mergeQueryKeys`로 query key를 선언적으로 관리
- **근거**: 현재 키가 3개뿐이라 수동 factory로 충분하고, 필요해질 때 도입해도 늦지 않음. 다만 개인 학습 목적으로 도입 시 어떤 형태가 되는지 경험해보고 싶어서 적용함
- **대안**: 수동 query key factory 유지 — 현재 규모에서는 이것으로 충분하며, 키가 10개 이상으로 늘어날 때 라이브러리 도입을 재검토

### [010] Zod 스키마로 URL searchParams 검증 통합

- **맥락**: FilterPanel, AvailableRoomList, BookingAction 3개 컴포넌트에서 동일한 `typeof` 기반 수동 파싱/검증 로직이 반복. `isEquipment` type guard도 별도로 관리 필요
- **결정**: `filterSchema`(Zod)를 정의하여 `schema.parse(parsed)` 한 줄로 파싱·검증·타입 추론을 통합
- **근거**: 스키마가 필터 조건의 형태를 선언적으로 문서화하며, 3곳의 중복 제거. `isEquipment` type guard도 `z.enum`으로 대체
- **대안**: 커스텀 훅으로 파싱 로직만 추출 — 중복은 제거되지만 검증 로직이 명령형으로 남음

### [011] ErrorBoundary 추가 (onReset prop 패턴)

- **맥락**: Suspense 기반 데이터 페칭 도입 후, 쿼리 에러 시 앱 전체가 크래시되는 문제. class component만 getDerivedStateFromError를 사용할 수 있어 useNavigate 등 훅 사용 불가
- **결정**: ErrorBoundary를 class component로 구현하되, `onReset` prop으로 에러 복구 동작을 외부에서 주입. App.tsx에서 `useNavigate`를 통해 홈 이동을 주입
- **근거**: ErrorBoundary가 라우터에 의존하지 않아 재사용 가능. 에러 복구 전략(홈 이동, 재시도 등)을 사용처에서 결정할 수 있음
- **대안**: `window.location.href = '/'`로 직접 이동 — 간단하지만 SPA 라우팅을 우회하여 전체 페이지 리로드 발생

### [012] 내 예약 목록에서 과거 날짜 예약 필터링

- **맥락**: 내 예약 목록에 오늘 이전 날짜의 예약 내역이 그대로 노출됨. 본래 백엔드에서 처리하는 것이 맞지만, mock 서버(`_tosslib`)는 수정 금지
- **결정**: MyReservationList에서 오늘 날짜 기준으로 과거 예약을 클라이언트에서 필터링. 건수 표시에도 동일 기준 적용
- **근거**: 사용자에게 유효한 예약만 보여주는 것이 UX상 자연스러움
- **대안**: 백엔드 API에서 필터링 — 실제 서비스에서는 이 방식이 맞지만 현재 mock 서버 수정 불가
- **참고**: mock 데이터(`_tosslib/server/data/rooms.ts`)의 예약 날짜가 과거(`2026-03-10`)로 고정되어 있어, 취소 관련 테스트에서 오늘 날짜의 mock 데이터를 반환하도록 테스트 코드를 불가피하게 수정함

### [013] 시간 슬롯 필터링 UX 개선 (보류)

- **맥락**: 오늘 날짜를 선택한 경우 이미 지난 시간대가 시작/종료 시간 옵션에 그대로 노출됨. 예약 가능한 시간이 없는 경우(예: 20:30 이후)에도 시간 Select가 표시됨
- **결정**: 아래 개선안을 검토했으나 현재는 보류
  - 오늘 날짜 선택 시 현재 시간 이전의 시간 슬롯 제외
  - 선택 가능한 시작 시간이 없으면 안내 문구 표시
  - DatePicker의 min을 예약 가능한 최소 날짜로 동적 설정
  - `useTimeSlots(date, startTime)` 커스텀 훅으로 로직을 공유하여 두 페이지에서 재사용
- **근거**: 시간 기반 필터링 로직을 추가하면 기존 테스트가 시간에 의존적으로 변하여 테스트 코드 수정이 광범위해짐. mock 서버 데이터가 과거 날짜로 고정되어 있어 테스트 환경과 실제 동작 간 괴리가 커지는 문제. 실제 서비스에서는 도입이 필요하지만, 현재 과제 범위에서는 테스트 안정성을 우선함

### [014] useFilterParams 훅으로 URL 파라미터 파싱 로직 일원화

- **맥락**: FilterPanel, AvailableRoomList, BookingAction 3개 컴포넌트에서 `qs.parse` + `filterSchema.parse` + 파생값 계산(`hasTimeInputs`, `hasTimeError`, `isFilterComplete`)을 각각 독립적으로 수행. 로직 분기가 분산되어 필터 완성 조건 변경 시 3곳을 동시에 수정해야 하는 문제
- **결정**: `useFilterParams()` 커스텀 훅을 추출하여 파싱 + 파생값 계산을 한 곳에서 관리. 각 컴포넌트는 훅에서 필요한 값만 구조 분해하여 사용
- **근거**: 필터 완성 조건이라는 핵심 비즈니스 로직이 한 곳에 정의되어 변경 시 영향 범위가 훅 내부로 한정됨
- **대안**: 부모 컴포넌트에서 한 번 파싱하여 prop으로 전달 — prop drilling이 깊어지고 컴포넌트의 자율성이 떨어짐

### [015] 필터 미완성 시 부모에서 조건부 렌더링으로 불필요한 쿼리 방지

- **맥락**: AvailableRoomList가 `useSuspenseQuery`로 rooms, reservations를 조회한 뒤 `if (!isFilterComplete) return null`로 early return. 필터가 미완성 상태에서도 API 요청이 발생하는 문제
- **결정**: 부모(`RoomBookingPage`)에서 `isFilterComplete` 조건으로 AvailableRoomList와 BookingAction의 마운트 자체를 제어
- **근거**: 마운트되지 않으면 내부 훅이 실행되지 않으므로 불필요한 쿼리가 원천 차단됨. `useSuspenseQuery`는 `skipToken`을 허용하지 않고, `useQuery` + `enabled`로 전환하면 Suspense 기반 구조와 일관성이 깨짐
- **대안**:
  - `useSuspenseQuery` 대신 `useQuery` + `enabled: isFilterComplete` 사용 — 쿼리 skip은 가능하지만 `data: T | undefined`로 타입이 변경되어 [008]의 이점이 사라짐
  - `skipToken` 사용 — react-query v5의 `useSuspenseQuery`에서는 지원하지 않음 (런타임 에러 발생 확인)

### [016] 예약 취소 버튼 중복 클릭 방지

- **맥락**: MyReservationList의 취소 버튼에 mutation pending 상태 처리가 없어 네트워크 지연 시 중복 취소 요청이 가능. BookingAction의 예약 확정 버튼에는 `isPending` 처리가 되어 있어 일관성도 부족
- **결정**: `cancelMutation.isPending` 시 전체 취소 버튼을 disabled 처리
- **근거**: 하나의 예약을 취소하는 동안 다른 예약의 취소도 동시에 실행되는 것은 부자연스러운 UX. 전체 disabled가 항목별 disabled보다 구현이 단순하고 사용자 혼란도 적음
- **대안**: 클릭한 항목의 취소 버튼만 disabled — 세밀한 제어가 가능하지만, mutation 단위 추적을 위해 별도 상태 관리가 필요해 복잡도 증가
