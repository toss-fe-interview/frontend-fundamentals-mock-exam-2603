# 리팩토링 과정 기록

## 원칙

`refactoring-perspective.md` 기반으로 진행한다.

- **what(목적)을 밖으로, how(세부사항)를 안으로** 추상화한다.
- **props가 인터페이스 역할**을 하여, 외부만 봐도 어떤 UI인지 예측 가능하게 한다.
- **관심사가 동일한 것끼리 가까이** 두어 시점 이동 비용을 줄인다.
- 기획서의 문장이 코드에 그대로 대응되도록 한다.

---

## ReservationStatusPage 분석

### 기획서 기준 관심사 4가지

```
1. 날짜를 선택한다
2. 해당 날짜의 예약 현황을 타임라인으로 본다 (블록 클릭 → 상세)
3. 내 예약 목록을 본다 + 취소할 수 있다
4. "예약하기" 버튼으로 예약 페이지로 이동한다
```

### 현재 문제

- 4가지 관심사가 하나의 파일(약 480줄)에 how까지 전부 펼쳐져 있다.
- 데이터 페칭(useQuery, useMutation)이 파일 상단에 몰려 있고, 실제 사용하는 UI와 멀리 떨어져 있어 시점 이동 비용이 발생한다.

### 리팩토링 후 목표하는 페이지 모습

```tsx
export function ReservationStatusPage() {
  const [date, setDate] = useState(formatDate(new Date()));

  return (
    <div>
      <Top.Top03>회의실 예약</Top.Top03>
      <SuccessMessage />
      <DatePicker value={date} onChange={setDate} />
      <ReservationTimeline date={date} />
      <MyReservations />
      <Button onClick={() => navigate('/booking')}>예약하기</Button>
    </div>
  );
}
```

### 분리 대상

| 컴포넌트 | what (외부에 드러남) | how (내부에 숨겨짐) |
|---|---|---|
| `DatePicker` | value, onChange | input[type=date], min 제한, 스타일링 |
| `ReservationTimeline` | date | rooms/reservations 페칭, 시간→퍼센트 변환, 블록 배치, 툴팁 토글 |
| `MyReservations` | - | myReservations 페칭, cancelMutation, confirm, 빈 상태 |
| `SuccessMessage` | - | location.state 처리, 메시지 타입별 스타일 |

---

## RoomBookingPage 분석

### 기획서 기준 관심사 4가지

```
1. 뒤로가기 → 예약 현황으로 돌아간다
2. 예약 조건을 입력한다 (날짜, 시간, 인원, 장비, 선호 층) + URL 쿼리 동기화
3. 조건에 맞는 예약 가능 회의실 목록을 본다 + 하나를 선택한다
4. 예약을 확정한다 (성공 → 이동, 실패 → 에러)
```

### 현재 문제

- state 10개가 파일 상단에 나열되어 있고, 관심사가 다른 state가 섞여 있다.
  - `selectedRoomId`는 회의실 목록의 관심사인데 필터 state들 사이에 있다.
  - `errorMessage`는 예약 확정의 관심사인데 역시 섞여 있다.
- 필터링/정렬 로직 20줄이 렌더링 사이에 인라인으로 존재한다.

### 분리 대상

| 컴포넌트 | what (외부에 드러남) | how (내부에 숨겨짐) |
|---|---|---|
| `FilterPanel` | filters(결과값) 제공 | 6개 state 관리, URL 쿼리 동기화, 검증 로직, handleFilterChange |
| `AvailableRoomList` | filters를 받아 표시 | rooms/reservations 페칭, 필터링·정렬, selectedRoomId, createMutation, 에러 처리 |

### 핵심 설계 포인트

FilterPanel → AvailableRoomList로 데이터가 흐르는 구조. 현재 코드가 이미 URL 쿼리 동기화를 하고 있으므로, **FilterPanel이 URL을 업데이트하고 AvailableRoomList가 URL에서 읽는 구조**가 자연스럽다. 링크 공유 기능도 유지된다.

---

## 작업 기록

### 1. DatePicker 분리

**파일**: `src/pages/components/DatePicker.tsx`

**Before** — ReservationStatusPage 내부에 how가 노출 (44줄)

```tsx
<div css={css`padding: 0 24px;`}>
  <Text ...>날짜 선택</Text>
  <Spacing size={16} />
  <div css={css`display: flex; flex-direction: column; gap: 6px;`}>
    <input
      type="date" value={date} min={formatDate(new Date())}
      onChange={e => setDate(e.target.value)}
      aria-label="날짜"
      css={css`/* 스타일 15줄 */`}
    />
  </div>
</div>
```

**After** — what만 노출

```tsx
<div css={css`padding: 0 24px;`}>
  <Text ...>날짜 선택</Text>
  <Spacing size={16} />
  <DatePicker value={date} onChange={setDate} />
</div>
```

**판단 근거**
- props(`value`, `onChange`)만으로 "날짜를 선택하는 컴포넌트"임을 알 수 있다.
- 과거 날짜 방지(`min`), input 스타일링은 DatePicker의 내부 관심사다.
- RoomBookingPage에도 동일한 날짜 input이 있으므로 재사용 가능하다.

### 2. Timeline 분리 (Compound Component)

**파일**: `src/pages/components/ReservationTimeline.tsx`

처음에 `<ReservationTimeline date={date} />` 형태로 데이터 페칭까지 통째로 감싸는 방향을 고려했지만, 이렇게 하면 외부에서 **UI가 어떤 형태인지 예측이 불가능**하다는 문제가 있었다. props가 `date` 하나뿐이면 인터페이스가 아니라 그냥 통로일 뿐이다.

**고민 과정**

1. `<ReservationTimeline date={date} />` — 너무 추상화됨. 외부에서 UI 형태 예측 불가.
2. `<ReservationTimeline rooms={rooms} reservations={reservations} />` — 여전히 "타임라인이 어떤 구조인지" 안 보임.
3. **Compound Component** — 시간 헤더, 회의실 행, 예약 블록이라는 UI 구조가 외부에서 읽힘. 채택.

**Before** — 175줄의 how가 페이지에 노출

```tsx
{/* 시간→퍼센트 계산, 블록 절대 배치, 툴팁 토글, 스타일링이 전부 인라인 */}
<div css={css`background: ...; border-radius: 14px; padding: 16px;`}>
  <div> {/* 시간 헤더 */}
    {HOUR_LABELS.map(t => {
      const left = (timeToMinutes(t) / TOTAL_MINUTES) * 100;
      return <Text css={css`position: absolute; left: ${left}%; ...`}>{t.slice(0, 2)}</Text>
    })}
  </div>
  {rooms.map(room => {
    const roomReservations = reservations.filter(...);
    return (
      <div> {/* 회의실 행 */}
        <Text>{room.name}</Text>
        <div> {/* 바 영역 */}
          {roomReservations.map(res => {
            const left = (timeToMinutes(res.start) / TOTAL_MINUTES) * 100;
            const width = ...;
            return (
              <div css={css`position: absolute; left: ${left}%; width: ${width}%; ...`}>
                <div role="button" onClick={...} css={css`/* 블록 스타일 */`} />
                {isActive && <div role="tooltip" css={css`/* 툴팁 스타일 15줄 */`}>...</div>}
              </div>
            );
          })}
        </div>
      </div>
    );
  })}
</div>
```

**After** — UI 구조가 읽히는 22줄

```tsx
<Timeline>
  <Timeline.HourHeader />
  {rooms.map(room => {
    const roomReservations = reservations.filter(r => r.roomId === room.id);
    return (
      <Timeline.RoomRow key={room.id} roomName={room.name}>
        {roomReservations.map(res => (
          <Timeline.ReservationBlock
            key={res.id}
            roomName={room.name}
            start={res.start}
            end={res.end}
            attendees={res.attendees}
            equipment={res.equipment}
          />
        ))}
      </Timeline.RoomRow>
    );
  })}
</Timeline>
```

**판단 근거**
- 외부에서 UI 구조가 읽힌다: "시간 헤더가 있고, 회의실별 행이 있고, 각 행에 예약 블록이 있다."
- `ReservationBlock`의 props(`start`, `end`, `attendees`, `equipment`)로 블록이 무엇을 보여주는지 예측 가능하다.
- how(시간→퍼센트 변환, 블록 절대 배치, 툴팁 토글/스타일링)는 각 서브 컴포넌트 내부에 숨겨졌다.
- 툴팁 토글 state(`isOpen`)는 각 `ReservationBlock`이 자체적으로 관리한다. Context 없이 단순하게 유지했다.
- 페이지에서 제거된 코드: `TIME_SLOTS`, `HOUR_LABELS`, `TIMELINE_START/END`, `TOTAL_MINUTES`, `timeToMinutes`, `activeReservation` state.

### 3. MyReservations + ReservationCard 분리 (Render Props)

**파일**: `src/pages/components/MyReservations.tsx`, `src/pages/components/ReservationCard.tsx`

**핵심 문제**: 내 예약 관련 코드(데이터 페칭, 취소 뮤테이션, 메시지 state, getRoomName)가 페이지 상단에 흩어져 있어서, 실제 UI와의 시점 이동 비용이 크다.

**고민 과정**

1. `useMyReservations` 훅으로 분리 — 훅이 페이지 상단에 선언되므로 UI와 여전히 멀어진다. 응집도 문제 해결 안 됨.
2. `<MyReservations />` 통째로 감싸기 — 외부에서 UI 형태(헤더, 카드 목록, 빈 상태)가 안 보인다.
3. **Render Props** — `MyReservations`가 데이터를 제공하고, UI 구조는 페이지에서 조합. 응집도와 가시성 모두 확보. 채택.

**관심사 분리: 메시지**

`message` state가 두 출처에서 사용되고 있었다:
- 예약 성공 메시지(`location.state`) → **페이지의 관심사** (페이지 간 이동에서 발생)
- 취소 성공/실패 메시지 → **MyReservations의 관심사** (취소 동작의 결과)

이를 분리하여 페이지는 `successMessage`만, MyReservations는 `cancelMessage`만 관리한다.

**Before** — 데이터와 UI가 분산 (페이지 상단 + 하단 100줄)

```tsx
// 페이지 상단: 데이터 페칭 + 뮤테이션 + 핸들러가 나열
const { data: myReservationList } = useQuery(['myReservations'], ...);
const cancelMutation = useMutation(...);
const handleCancel = async (id) => { ... setMessage(...) };
const getRoomName = (roomId) => rooms.find(...)?.name;

// 한참 아래: UI에서 사용
{myReservationList.map(res => (
  <div css={css`/* 카드 스타일 */`}>
    <ListRow contents={...} right={<Button onClick={...}>취소</Button>} />
  </div>
))}
```

**After** — 데이터와 UI가 한 블록 안에서 응집

```tsx
<MyReservations>
  {({ myReservations, getRoomName, handleCancel, cancelMessage }) => (
    <>
      {cancelMessage && <div>...</div>}

      <Text>내 예약</Text> <Text>{myReservations.length}건</Text>

      {myReservations.length === 0 ? (
        <Text>예약 내역이 없습니다.</Text>
      ) : (
        myReservations.map(res => (
          <ReservationCard
            key={res.id}
            roomName={getRoomName(res.roomId)}
            date={res.date}
            time={`${res.start}~${res.end}`}
            attendees={res.attendees}
            equipment={res.equipment}
            onCancel={() => handleCancel(res.id)}
          />
        ))
      )}
    </>
  )}
</MyReservations>
```

**판단 근거**
- render props로 데이터와 UI가 **같은 블록 안에** 위치 — 시점 이동 없음.
- UI 구조(메시지 배너, 헤더+건수, 빈 상태, 카드 목록)가 페이지에서 그대로 읽힌다.
- `ReservationCard`의 props(`roomName`, `date`, `time`, `attendees`, `equipment`, `onCancel`)로 카드가 무엇을 보여주는지 예측 가능.
- how(데이터 페칭, 취소 뮤테이션, 메시지 관리, roomId→이름 변환)는 `MyReservations` 내부에 숨겨짐.
- 카드 스타일링, ListRow 조합, confirm 다이얼로그는 `ReservationCard` 내부에 숨겨짐.
- 페이지에서 제거된 코드: `queryClient`, `useMutation`, `cancelMutation`, `handleCancel`, `getRoomName`, `EQUIPMENT_LABELS`, `getMyReservations` import.

**오버 엔지니어링 판단: 카드 목록 래퍼**

카드 목록의 레이아웃 div(`display: flex; flex-direction: column; gap: 10px`)도 how에 해당하지만, `ReservationCard.List` 같은 래퍼로 추상화하는 것은 이득보다 비용이 크다. 이 div 하나 때문에 시점 이동이 발생하거나 코드 이해가 어려워지지 않으므로 그대로 둔다.

### 4. RoomBookingPage — URL을 Single Source of Truth로 전환

**파일**: `src/pages/RoomBookingPage/index.tsx`

**핵심 문제**: 필터 state 6개가 각각 `useState`로 선언되고, `useEffect`로 URL 쿼리 파라미터와 양방향 동기화하고 있었다. state와 URL이라는 **두 출처**가 존재하여 동기화 코드가 필요했고, 이 동기화 자체가 불필요한 how였다.

**Before** — state와 URL 이중 관리 + useEffect 동기화

```tsx
const [date, setDate] = useState(searchParams.get('date') || formatDate(new Date()));
const [startTime, setStartTime] = useState(searchParams.get('startTime') || '');
const [endTime, setEndTime] = useState(searchParams.get('endTime') || '');
const [attendees, setAttendees] = useState(Number(searchParams.get('attendees')) || 1);
const [equipment, setEquipment] = useState<string[]>(
  searchParams.get('equipment') ? searchParams.get('equipment')!.split(',').filter(Boolean) : []
);
const [preferredFloor, setPreferredFloor] = useState<number | null>(
  searchParams.get('floor') ? Number(searchParams.get('floor')) : null
);

// state → URL 동기화
useEffect(() => {
  const params: Record<string, string> = {};
  if (date) params.date = date;
  if (startTime) params.startTime = startTime;
  // ... 6개 필드 전부 수동 매핑
  setSearchParams(params, { replace: true });
}, [date, startTime, endTime, attendees, equipment, preferredFloor, setSearchParams]);

// 필터 변경마다 호출
const handleFilterChange = () => {
  setSelectedRoomId(null);
  setErrorMessage(null);
};

// onChange마다 setState + handleFilterChange 두 번 호출
onChange={e => { setStartTime(e.target.value); handleFilterChange(); }}
```

**After** — URL이 유일한 진실의 원천

```tsx
// URL에서 직접 파생 — useState 없음
const date = searchParams.get('date') || formatDate(new Date());
const startTime = searchParams.get('startTime') || '';
const endTime = searchParams.get('endTime') || '';
const attendees = Number(searchParams.get('attendees')) || 1;
const equipment = searchParams.get('equipment')?.split(',').filter(Boolean) ?? [];
const preferredFloor = searchParams.get('floor') ? Number(searchParams.get('floor')) : null;

// URL 업데이트 + 선택 초기화를 하나로 통합
const updateFilter = (key: string, value: string) => {
  setSearchParams(prev => {
    const next = new URLSearchParams(prev);
    if (value) next.set(key, value);
    else next.delete(key);
    return next;
  }, { replace: true });
  setSelectedRoomId(null);
  setErrorMessage(null);
};

// onChange가 단순해짐
onChange={e => updateFilter('startTime', e.target.value)}
```

**판단 근거**
- `useEffect` 제거 — state→URL 동기화라는 간접 경로가 사라졌다.
- `handleFilterChange` 제거 — `updateFilter`에 선택 초기화가 통합되었다.
- 6개 `useState` → 순수 파생값 — URL이 유일한 출처이므로 state 중복이 없다.
- `selectedRoomId`와 `errorMessage`만 `useState`로 남아있다. 이 둘은 URL에 저장할 필요가 없는 UI 인터랙션 상태이므로 적절하다.
- 기존 동작(링크 공유, 뒤로가기 시 필터 유지)이 그대로 유지된다.

### 5. Chip, NumberInput 분리 — 입력 컴포넌트 추상화 레벨 통일

**파일**: `src/pages/components/Chip.tsx`, `src/pages/components/NumberInput.tsx`

**핵심 문제**: 페이지에 사용되는 입력 컴포넌트의 추상화 레벨이 불균일했다. `Select`는 tosslib에서 제공되어 CSS가 숨겨져 있고, `DatePicker`도 분리했지만, `<input type="number">`와 장비 토글 `<button>`은 CSS가 그대로 노출되어 있었다.

**고민 과정**

1. `ChipGroup` — `options`, `selected`, `onChange`를 받아 내부에서 렌더링. 하지만 어떤 칩이 있는지 외부에서 안 보인다. 기각.
2. **개별 `Chip`** — CSS만 숨기고 현재 구조(map, toggle 로직)는 그대로 유지. 외부에서 각 칩이 보인다. 채택.

**Before** — CSS가 인라인으로 노출

```tsx
{/* number input: CSS 7줄 인라인 */}
<input
  type="number" min={1} value={attendees}
  onChange={e => { ... }}
  css={css`
    box-sizing: border-box; font-size: 16px; font-weight: 500; ...
    background-color: ${colors.grey50}; border-radius: 12px; ...
    &:focus { border-color: ${colors.blue500}; }
  `}
/>

{/* 장비 토글: selected/unselected 분기 스타일 인라인 */}
<button
  aria-pressed={selected}
  css={css`
    border: 1px solid ${selected ? colors.blue500 : colors.grey200};
    background: ${selected ? colors.blue50 : colors.grey50};
    color: ${selected ? colors.blue600 : colors.grey700};
    &:hover { border-color: ${selected ? colors.blue500 : colors.grey400}; }
  `}
>
  {EQUIPMENT_LABELS[eq]}
</button>
```

**After** — CSS가 컴포넌트 안으로, 구조는 그대로

```tsx
<NumberInput
  value={attendees}
  min={1}
  onChange={v => { ... }}
  aria-label="참석 인원"
/>

<Chip
  selected={selected}
  onClick={() => { ... }}
  aria-label={EQUIPMENT_LABELS[eq]}
>
  {EQUIPMENT_LABELS[eq]}
</Chip>
```

**판단 근거**
- `NumberInput`의 props(`value`, `min`, `onChange`)로 "숫자 입력"임을 예측할 수 있다. CSS는 DatePicker, Select와 동일한 레벨로 내부에 숨겨졌다.
- `Chip`의 props(`selected`, `onClick`, `children`)로 "선택 가능한 칩"임을 예측할 수 있다. selected/unselected 스타일 분기는 내부 관심사다.
- 장비 목록의 map, toggle 로직은 페이지에 그대로 남아있어서 **어떤 칩이 있고 클릭하면 어떻게 동작하는지** 외부에서 읽힌다.
- `ChipGroup`으로 묶지 않은 이유: 묶으면 어떤 칩이 렌더링되는지 외부에서 보이지 않는다. `ChipGroup`의 `options` props는 인터페이스가 아니라 데이터 통로일 뿐이다.

### 6. validateFilters, getAvailableRooms 순수 함수 추출 + RoomCard 분리

**파일**: `src/pages/RoomBookingPage/index.tsx` (순수 함수), `src/pages/components/RoomCard.tsx`

**핵심 문제**: 입력 검증 로직과 필터링/정렬 로직이 컴포넌트 본문에 인라인으로 존재하여, 페이지가 "what"이 아닌 "how"를 읽게 만들고 있었다. 회의실 카드도 selected/unselected CSS + ListRow 조합이 노출되어 있었다.

**Before** — 검증·필터링 로직이 인라인으로 노출

```tsx
// 입력 검증: 조건 분기가 인라인
let validationError: string | null = null;
const hasTimeInputs = startTime !== '' && endTime !== '';
if (hasTimeInputs) {
  if (endTime <= startTime) {
    validationError = '종료 시간은 시작 시간보다 늦어야 합니다.';
  } else if (attendees < 1) {
    validationError = '참석 인원은 1명 이상이어야 합니다.';
  }
}

// 필터링: 5가지 조건 + 정렬이 18줄에 걸쳐 인라인
const availableRooms = isFilterComplete
  ? rooms
      .filter(room => {
        if (room.capacity < attendees) return false;
        if (!equipment.every(...)) return false;
        if (preferredFloor !== null && ...) return false;
        const hasConflict = reservations.some(...);
        ...
      })
      .sort(...)
  : [];

// 회의실 카드: CSS + ListRow 조합이 인라인
<div css={css`border: 2px solid ${isSelected ? colors.blue500 : ...}; ...`}>
  <ListRow contents={<ListRow.Text2Rows top={room.name} bottom={...} />} ... />
</div>
```

**After** — what만 보임

```tsx
// 검증: "필터를 검증한다"
const validationError = hasTimeInputs ? validateFilters({ startTime, endTime, attendees }) : null;

// 필터링: "가능한 회의실을 가져온다"
const availableRooms = isFilterComplete
  ? getAvailableRooms(rooms, reservations, { date, startTime, endTime, attendees, equipment, preferredFloor })
  : [];

// 카드: props로 UI 예측 가능
<RoomCard
  name={room.name}
  floor={room.floor}
  capacity={room.capacity}
  equipment={room.equipment}
  selected={selectedRoomId === room.id}
  onClick={() => setSelectedRoomId(room.id)}
/>
```

**판단 근거**
- `validateFilters`와 `getAvailableRooms`는 순수 함수로, 컴포넌트에 의존하지 않는다. 페이지에서는 함수 이름만으로 "무엇을 하는지" 읽힌다.
- `RoomCard`의 props(`name`, `floor`, `capacity`, `equipment`, `selected`, `onClick`)로 "이름, 층, 인원, 장비를 보여주는 선택 가능한 카드"임을 예측할 수 있다. `room` 객체를 통째로 넘기지 않은 이유: 내부에서 어떤 필드를 쓰는지 궁금해지기 때문이다.
- CSS(selected/unselected 스타일) + ListRow 조합은 `RoomCard` 내부에 숨겨졌다.
