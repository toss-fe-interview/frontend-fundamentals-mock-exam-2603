import { css } from '@emotion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Spacing, Button, Text, Select } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { ToastMessage } from '@/app/provider';
import {
  dateUtils,
  bookingFilterLogics,
  Layout,
  RoomBookingList,
  useReservationRepository,
  useReservationAuthRepository,
  useRoomRepository,
  useEquipmentRepository,
  type Room,
  BookingFilter,
} from '@/domain/reservation';
import { Chip, ErrorMessage, InputBox, LabeledContainer, TextButton } from '@/components';
import { pages } from '@/constants';
import { useBookingFilterState } from './useBookingFilterState';

export function RoomBookingPage() {
  const navigate = useNavigate();
  const { updateMessage } = ToastMessage.ConsumerAction();

  // local state
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const resetState = () => {
    setSelectedRoomId(null);
    updateMessage(null);
  };
  const { filters, updateFilter } = useBookingFilterState({ onChangeFilter: resetState });

  // TODO model (repository) > business-logic > view 좀 더 좋은 구조 없을지
  // repository
  const { rooms } = useRoomRepository();
  const { reservations } = useReservationRepository({ date: filters.date });
  const { isLoading, createReservation } = useReservationAuthRepository();
  const { equipments } = useEquipmentRepository();

  // business-logic
  const floors = bookingFilterLogics.getAvailableFloors(rooms);
  const validation = bookingFilterLogics.checkRequiredFields(filters);
  const validateMessage = validation.valid === false ? validation.message : null;
  let availableRooms: Room[] = [];
  if (validation.valid) availableRooms = bookingFilterLogics.getAvailableRooms(filters, rooms, reservations);

  // view
  const TIME_SLOTS = dateUtils.getTimeSlots({ startH: 9, endH: 20 });
  const formOptions = {
    startTime: TIME_SLOTS.map(t => ({ label: t, key: t })),
    endTime: TIME_SLOTS.slice(1).map(t => ({ label: t, key: t })),
    equipment: equipments,
    preferredFloor: floors.map(f => ({ label: f.toString(), key: f })),
  };

  const handleBook = async () => {
    await createReservation({
      roomId: selectedRoomId!, // 검증 로직을 repository에서 처리하기 위한 타입 단언
      date: filters.date,
      start: filters.startTime,
      end: filters.endTime,
      attendees: filters.attendees,
      equipment: filters.equipment,
    })
      .then(() => {
        updateMessage({ type: 'success', text: '예약이 완료되었습니다!' });
        navigate(pages.reservation.status);
      })
      .catch((err: Error) => updateMessage({ type: 'error', text: err.message ?? '예약에 실패했습니다.' }))
      .finally(() => setSelectedRoomId(null));
  };

  return (
    <Layout>
      <div
        css={css`
          padding: 12px 24px 0;
        `}
      >
        <TextButton onClick={() => navigate(pages.reservation.status)} aria-label="뒤로가기">
          ← 예약 현황으로
        </TextButton>
      </div>
      <Layout.Header>예약하기</Layout.Header>
      {/* 예약 조건 입력 */}
      <Layout.Content>
        <BookingFormComponent filters={filters} options={formOptions} updateFilter={updateFilter} />
      </Layout.Content>
      {validateMessage && <ErrorMessage>{validateMessage}</ErrorMessage>}
      <Layout.Divider />
      {/* 예약 가능 회의실 목록 */}
      {availableRooms.length > 0 && (
        <Layout.Content>
          <RoomBookingList rooms={availableRooms} selectedRoomId={selectedRoomId} onSelect={setSelectedRoomId} />
          <Spacing size={16} />
          <Button display="full" onClick={handleBook} disabled={isLoading}>
            {isLoading ? '예약 중...' : '확정'}
          </Button>
        </Layout.Content>
      )}
      <Spacing size={24} />
    </Layout>
  );
}

function BookingFormComponent({
  filters,
  options,
  updateFilter,
}: {
  filters: BookingFilter;
  options: {
    startTime: { label: string; key: string }[];
    endTime: { label: string; key: string }[];
    equipment: { label: string; key: string }[];
    preferredFloor: { label: string; key: number }[];
  };
  updateFilter: (key: keyof BookingFilter, value: BookingFilter[keyof BookingFilter]) => void;
}) {
  return (
    <>
      <Text typography="t5" fontWeight="bold" color={colors.grey900}>
        예약 조건
      </Text>
      <Spacing size={16} />
      {/* 날짜 */}
      <LabeledContainer label="날짜">
        <InputBox
          type="date"
          value={filters.date}
          min={dateUtils.formatDate(new Date())}
          onChange={e => updateFilter('date', e.target.value)}
          aria-label="날짜"
        />
      </LabeledContainer>
      <Spacing size={14} />

      {/* 시간 */}
      <div
        css={css`
          display: flex;
          gap: 12px;
        `}
      >
        <LabeledContainer label="시작 시간">
          <Select
            value={filters.startTime}
            onChange={e => updateFilter('startTime', e.target.value)}
            aria-label="시작 시간"
          >
            <option value="">선택</option>
            {options.startTime.map(t => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </Select>
        </LabeledContainer>
        <LabeledContainer label="종료 시간">
          <Select
            value={filters.endTime}
            onChange={e => updateFilter('endTime', e.target.value)}
            aria-label="종료 시간"
          >
            <option value="">선택</option>
            {options.endTime.map(t => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </Select>
        </LabeledContainer>
      </div>
      <Spacing size={14} />

      {/* 참석 인원 + 선호 층 */}
      <div
        css={css`
          display: flex;
          gap: 12px;
        `}
      >
        <LabeledContainer label="참석 인원">
          <InputBox
            type="number"
            min={1}
            value={filters.attendees}
            onChange={e => updateFilter('attendees', Math.max(1, Number(e.target.value)))}
            aria-label="참석 인원"
          />
        </LabeledContainer>
        <LabeledContainer label="선호 층">
          <Select
            value={filters.preferredFloor ?? ''}
            onChange={e => updateFilter('preferredFloor', e.target.value === '' ? null : Number(e.target.value))}
            aria-label="선호 층"
          >
            <option value="">전체</option>
            {options.preferredFloor.map(f => (
              <option key={f.key} value={f.key}>
                {f.label}
              </option>
            ))}
          </Select>
        </LabeledContainer>
      </div>
      <Spacing size={14} />

      {/* 장비 */}
      <LabeledContainer label="필요 장비">
        <Chip selected={filters.equipment} onChange={e => updateFilter('equipment', e)} options={options.equipment} />
      </LabeledContainer>
    </>
  );
}
