import { css } from '@emotion/react';
import { useState } from 'react';
import { Spacing, Button, Text, Select } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import axios, { type AxiosError } from 'axios';
import { NavigateMessage } from '@/app/provider';
import {
  dateUtils,
  equipmentUtils,
  bookingFilterLogics,
  Layout,
  RoomBookingList,
  useReservationRepository,
  useReservationAuthRepository,
  useRoomRepository,
  type Room,
} from '@/domain/reservation';
import { Chip, ErrorMessage, InputBox, LabeledContainer, TextButton } from '@/components';
import { pages } from '@/constants';
import { type ChangeFilterFunction, useBookingFilterState } from './useBookingFilterState';

const TIME_SLOTS = dateUtils.getTimeSlots({ startH: 9, endH: 20 });
const EQUIPMENT_PAIRS = equipmentUtils.getEquipmentPairs();

export function RoomBookingPage() {
  const { navigate, updateMessage } = NavigateMessage.ConsumerAction();
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const { filters, onChangeFilter } = useBookingFilterState();

  // TODO model (repository) > business-logic > view 좀 더 좋은 구조 없을지
  // repository
  const { rooms } = useRoomRepository();
  const { reservations } = useReservationRepository({ date: filters.date });
  const { isLoading, createReservation } = useReservationAuthRepository();

  // business-logic
  const floors = bookingFilterLogics.getAvailableFloors(rooms);
  const validation = bookingFilterLogics.checkRequiredFields(filters);
  const valid = Boolean(validation.valid);
  const validateMessage = validation.valid === false ? validation.message : null;
  let availableRooms: Room[] = [];
  if (valid) availableRooms = bookingFilterLogics.getAvailableRooms(filters, rooms, reservations);

  const setErrorMessage = (message: string | null) => {
    updateMessage(message ? { type: 'error', text: message } : null);
  };

  // 필터 변경 시 선택 초기화
  const handleFilterChange: ChangeFilterFunction = (key, value) => {
    onChangeFilter(key, value);

    // reset
    setSelectedRoomId(null);
    setErrorMessage(null);
  };

  const handleBook = async () => {
    // TODO: validateMessage와의 차이점 UX 고민 필요
    if (!selectedRoomId) return setErrorMessage('회의실을 선택해주세요.');
    if (!filters.startTime || !filters.endTime) return setErrorMessage('시작 시간과 종료 시간을 선택해주세요.');

    await createReservation({
      roomId: selectedRoomId,
      date: filters.date,
      start: filters.startTime,
      end: filters.endTime,
      attendees: filters.attendees,
      equipment: filters.equipment,
    })
      .then(result => {
        if ('ok' in result && result.ok) {
          navigate(pages.reservation.status, { type: 'success', text: '예약이 완료되었습니다!' });
        } else {
          throw new Error(result.message ?? '예약에 실패했습니다.');
        }
      })
      .catch((err: AxiosError | Error) => {
        let serverMessage: string;
        if (axios.isAxiosError(err)) {
          const data = err.response?.data as { message?: string } | undefined;
          serverMessage = data?.message ?? '예약에 실패했습니다.';
        } else {
          const unknownError = err as Error;
          serverMessage = unknownError.message;
        }

        setErrorMessage(serverMessage);
        setSelectedRoomId(null);
      });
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
            onChange={e => handleFilterChange('date', e.target.value)}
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
              onChange={e => handleFilterChange('startTime', e.target.value)}
              aria-label="시작 시간"
            >
              <option value="">선택</option>
              {TIME_SLOTS.map(t => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </LabeledContainer>
          <LabeledContainer label="종료 시간">
            <Select
              value={filters.endTime}
              onChange={e => handleFilterChange('endTime', e.target.value)}
              aria-label="종료 시간"
            >
              <option value="">선택</option>
              {TIME_SLOTS.slice(1).map(t => (
                <option key={t} value={t}>
                  {t}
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
              onChange={e => handleFilterChange('attendees', Math.max(1, Number(e.target.value)))}
              aria-label="참석 인원"
            />
          </LabeledContainer>
          <LabeledContainer label="선호 층">
            <Select
              value={filters.preferredFloor ?? ''}
              onChange={e =>
                handleFilterChange('preferredFloor', e.target.value === '' ? null : Number(e.target.value))
              }
              aria-label="선호 층"
            >
              <option value="">전체</option>
              {floors.map((f: number) => (
                <option key={f} value={f}>
                  {f}층
                </option>
              ))}
            </Select>
          </LabeledContainer>
        </div>
        <Spacing size={14} />

        {/* 장비 */}
        <LabeledContainer label="필요 장비">
          <Chip
            selected={filters.equipment}
            onChange={e => handleFilterChange('equipment', e)}
            options={EQUIPMENT_PAIRS}
          />
        </LabeledContainer>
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
