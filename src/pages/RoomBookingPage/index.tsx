import { css } from '@emotion/react';
import { Suspense, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBookingParams, formatDate } from 'hooks/useBookingParams';
import { useQuery } from '@tanstack/react-query';
import { Top, Spacing, Border, Text, Select } from '_tosslib/components';
import { FixedBottomCTA } from 'shared/FixedBottomCTA';
import { Chip } from 'shared/Chip';
import { colors } from '_tosslib/constants/colors';
import { getRoomsQueryOptions } from 'queries/rooms';
import { useCreateReservationMutation } from 'queries/mutations';
import { AvailableRoomList } from './AvailableRoomList';
import { EQUIPMENT_LABELS, ALL_EQUIPMENT_KEYS } from 'constants/equipment';
import { TIME_SLOTS } from 'utils/time.utils';
import { BookingPolicy } from 'models/booking.policy';

export function RoomBookingPage() {
  const navigate = useNavigate();
  const [bookingParams, setParam] = useBookingParams();

  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: rooms = [] } = useQuery(getRoomsQueryOptions());

  const createMutation = useCreateReservationMutation();

  // 입력 검증
  const hasTimeInputs = bookingParams.startTime !== '' && bookingParams.endTime !== '';
  let validationError: string | null = null;
  if (hasTimeInputs) {
    if (!BookingPolicy.isValidTimeRange(bookingParams.startTime, bookingParams.endTime)) {
      validationError = '종료 시간은 시작 시간보다 늦어야 합니다.';
    } else if (bookingParams.attendees < 1) {
      validationError = '참석 인원은 1명 이상이어야 합니다.';
    }
  }
  const isFilterComplete = BookingPolicy.isFilterComplete(bookingParams);

  const floors = [...new Set(rooms.map((r) => r.floor))].sort((a, b) => a - b);

  const handleBook = () => {
    if (!selectedRoomId) {
      setErrorMessage('회의실을 선택해주세요.');
      return;
    }

    createMutation.mutate(
      {
        roomId: selectedRoomId,
        date: bookingParams.date,
        start: bookingParams.startTime,
        end: bookingParams.endTime,
        attendees: bookingParams.attendees,
        equipment: bookingParams.equipment,
      },
      {
        onSuccess: (result) => {
          if (result.ok) {
            navigate('/', { state: { message: '예약이 완료되었습니다!' } });
            return;
          }
          setErrorMessage(result.message ?? '예약에 실패했습니다.');
          setSelectedRoomId(null);
        },
        onError: (err) => {
          setErrorMessage(err instanceof Error ? err.message : '예약에 실패했습니다.');
          setSelectedRoomId(null);
        },
      }
    );
  };

  return (
    <div css={css`background: ${colors.white}; padding-bottom: 40px;`}>
      <div css={css`padding: 12px 24px 0;`}>
        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label="뒤로가기"
          css={css`
            background: none; border: none; padding: 0; cursor: pointer; font-size: 14px;
            color: ${colors.grey600}; &:hover { color: ${colors.grey900}; }
          `}
        >
          ← 예약 현황으로
        </button>
      </div>

      <Top.Top03 css={css`padding-left: 24px; padding-right: 24px;`}>
        예약하기
      </Top.Top03>

      <Spacing size={24} />

      {/* 예약 조건 입력 */}
      <div css={css`padding: 0 24px;`}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 조건
        </Text>
        <Spacing size={16} />

        {/* 날짜 */}
        <div css={css`display: flex; flex-direction: column; gap: 6px;`}>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>날짜</Text>
          <input
            type="date"
            value={bookingParams.date}
            min={formatDate(new Date())}
            onChange={e => { setParam('date', e.target.value); }}
            aria-label="날짜"
            css={css`
              box-sizing: border-box; font-size: 16px; font-weight: 500; line-height: 1.5; height: 48px;
              background-color: ${colors.grey50}; border-radius: 12px; color: ${colors.grey800};
              width: 100%; border: 1px solid ${colors.grey200}; padding: 0 16px; outline: none;
              transition: border-color 0.15s; &:focus { border-color: ${colors.blue500}; }
            `}
          />
        </div>
        <Spacing size={14} />

        {/* 시간 */}
        <div css={css`display: flex; gap: 12px;`}>
          <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>시작 시간</Text>
            <Select
              value={bookingParams.startTime}
              onChange={e => { setParam('startTime', e.target.value); }}
              aria-label="시작 시간"
            >
              <option value="">선택</option>
              {TIME_SLOTS.slice(0, -1).map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </Select>
          </div>

          <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>종료 시간</Text>
            <Select
              value={bookingParams.endTime}
              onChange={e => { setParam('endTime', e.target.value); }}
              aria-label="종료 시간"
            >
              <option value="">선택</option>
              {TIME_SLOTS.slice(1).map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </Select>
          </div>
        </div>
        <Spacing size={14} />

        {/* 참석 인원 + 선호 층 */}
        <div css={css`display: flex; gap: 12px;`}>
          <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>참석 인원</Text>
            <input
              type="number"
              min={1}
              value={bookingParams.attendees}
              onChange={e => { setParam('attendees', Math.max(1, Number(e.target.value))); }}
              aria-label="참석 인원"
              css={css`
                box-sizing: border-box; font-size: 16px; font-weight: 500; line-height: 1.5; height: 48px;
                background-color: ${colors.grey50}; border-radius: 12px; color: ${colors.grey800};
                width: 100%; border: 1px solid ${colors.grey200}; padding: 0 16px; outline: none;
                transition: border-color 0.15s; &:focus { border-color: ${colors.blue500}; }
              `}
            />
          </div>
          <div css={css`display: flex; flex-direction: column; gap: 6px; flex: 1;`}>
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>선호 층</Text>
            <Select
              value={bookingParams.preferredFloor ?? ''}
              onChange={e => {
                const val = e.target.value;
                setParam('floor', val === '' ? null : Number(val));
              }}
              aria-label="선호 층"
            >
              <option value="">전체</option>
              {floors.map((f: number) => (
                <option key={f} value={f}>{f}층</option>
              ))}
            </Select>
          </div>
        </div>
        <Spacing size={14} />

        <div>
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>필요 장비</Text>

          <Spacing size={8} />

          <div css={css`display: flex; gap: 8px; flex-wrap: wrap;`}>
            {ALL_EQUIPMENT_KEYS.map(eq => {
              const selected = bookingParams.equipment.includes(eq);
              return (
                <Chip
                  key={eq}
                  label={EQUIPMENT_LABELS[eq]}
                  selected={selected}
                  onClick={() => {
                    const next = selected ? bookingParams.equipment.filter(e => e !== eq) : [...bookingParams.equipment, eq];
                    setParam('equipment', next);
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>

      {validationError && (
        <div css={css`padding: 0 24px;`}>
          <Spacing size={8} />
          <span css={css`color: ${colors.red500}; font-size: 14px;`} role="alert">{validationError}</span>
        </div>
      )}

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {isFilterComplete ? (
        <div css={css`padding: 0 24px;`}>
          {errorMessage && (
            <>
              <div
                css={css`
                  padding: 10px 14px; border-radius: 10px; background: ${colors.red50};
                  display: flex; align-items: center; gap: 8px;
                `}
              >
                <Text typography="t7" fontWeight="medium" color={colors.red500}>{errorMessage}</Text>
              </div>
              <Spacing size={16} />
            </>
          )}

          <Suspense fallback={<AvailableRoomList.Loading />}>
            <AvailableRoomList
              params={bookingParams}
              selectedRoomId={selectedRoomId}
              onSelect={setSelectedRoomId}
            />
          </Suspense>
        </div>
      ) : (
        <div
          css={css`
            padding: 48px 24px;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 4px;
          `}
        >
          <Text typography="t6" fontWeight="medium" color={colors.grey500}>
            시작 시간과 종료 시간을 선택하면
          </Text>
          <Text typography="t6" fontWeight="medium" color={colors.grey500}>
            예약 가능한 회의실을 확인할 수 있어요
          </Text>
        </div>
      )}

      <Spacing size={48} />

      {isFilterComplete && (
        <FixedBottomCTA display="full" onClick={handleBook} disabled={createMutation.isPending}>
          {createMutation.isPending ? '예약 중...' : '확정'}
        </FixedBottomCTA>
      )}
    </div>
  );
}
