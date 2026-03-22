# 회의실 예약 서비스

날짜별 회의실 예약 현황을 확인하고, 원하는 시간/인원/장비 조건으로 회의실을 예약할 수 있는 웹 애플리케이션입니다.

## 시작하기

```sh
yarn start
```

## 테스트

```sh
yarn test
```

---

## 페이지 구조

### 예약 현황 (`/`)
- 날짜 선택 → 해당 날짜의 회의실별 예약 타임라인 조회 (09:00 ~ 20:00)
- 타임라인 블록 클릭 시 예약 상세 정보(시간, 인원, 장비) 팝오버 표시
- 내 예약 목록 조회 및 취소
- 선택한 날짜는 URL 쿼리 파라미터(`?date=`)로 유지

### 예약하기 (`/booking`)
- 날짜, 시작/종료 시간, 참석 인원, 필요 장비, 선호 층 조건 입력
- 입력 조건에 맞는 예약 가능 회의실 목록 실시간 필터링
- 회의실 선택 후 예약 확정
- 필터 조건 전체가 URL 쿼리 파라미터로 공유 가능

---

## 프로젝트 구조

```
src/
├── pages/
│   ├── ReservationStatusPage/
│   │   ├── index.tsx               # 페이지 진입점 (UI 조립)
│   │   ├── useReservationStatus.ts # 데이터 페칭 및 상태 관리
│   │   ├── Timeline.tsx            # 회의실별 예약 타임라인
│   │   └── MyReservations.tsx      # 내 예약 목록 + 취소
│   └── RoomBookingPage/
│       ├── index.tsx               # 페이지 진입점 (UI 조립)
│       ├── useRoomBooking.ts       # 필터 상태, 필터링 로직, 예약 생성
│       ├── FilterPanel.tsx         # 예약 조건 입력 폼
│       └── AvailableRoomList.tsx   # 예약 가능 회의실 목록 + 확정
└── _tosslib/                       # 공통 컴포넌트 라이브러리
    └── components/
        ├── DatePicker.tsx          # 날짜 선택 input (공통)
        └── ...
```

---

## 주요 설계 결정

### URL 쿼리 파라미터로 상태 동기화
날짜, 필터 조건 등 공유 가능한 상태는 모두 URL 쿼리 파라미터로 관리합니다. `useState` + `useEffect` 동기화 방식 대신 `useSearchParams`에서 직접 읽고 씁니다.

### 커스텀 훅으로 UI와 로직 분리
`useReservationStatus`, `useRoomBooking`이 데이터 페칭, 상태 관리, 비즈니스 로직을 캡슐화합니다. 컴포넌트는 UI 렌더링에만 집중하며, 추후 상태 관리 방식(URL → localStorage → 전역 상태)이 바뀌어도 훅 내부만 수정하면 됩니다.

### 컴포넌트 네이밍은 요구사항 문서와 1:1 매칭
`Timeline`, `FilterPanel`, `AvailableRoomList`, `MyReservations` 등 컴포넌트 이름이 요구사항 명세의 용어와 동일하여 코드와 문서 사이의 맥락 전환 비용을 줄입니다.

