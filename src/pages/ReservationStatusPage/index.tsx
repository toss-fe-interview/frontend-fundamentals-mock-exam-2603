import { css } from '@emotion/react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Top, Spacing, Border, Button, Text, ListRow } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { getRooms, getReservations, getMyReservations, cancelReservation } from 'pages/remotes';
import type { Room, Reservation } from 'pages/remotes';
import { AlertBanner } from 'pages/components/AlertBanner';
import { EQUIPMENT_LABELS, HOUR_LABELS, TOTAL_MINUTES, TIMELINE_START } from 'pages/constants';
import { formatDate, timeToMinutes } from 'pages/utils';
import { inputFieldCss } from 'pages/styles';
import { StickyBottomCTA } from 'pages/components/StickyBottomCTA';

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const [date, setDate] = useState(searchParams.get('date') || formatDate(new Date()));

  const locationState = location.state as { message?: string } | null;
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    locationState?.message ? { type: 'success', text: locationState.message } : null
  );

  useEffect(() => {
    if (locationState?.message) {
      window.history.replaceState({}, '');
    }
  }, [locationState]);

  const { data: rooms = [] } = useQuery(['rooms'], getRooms);
  const { data: reservations = [] } = useQuery(['reservations', date], () => getReservations(date), { enabled: !!date });
  const { data: myReservationList = [] } = useQuery(['myReservations'], getMyReservations);

  const cancelMutation = useMutation((id: string) => cancelReservation(id), {
    onSuccess: () => {
      queryClient.invalidateQueries(['reservations']);
      queryClient.invalidateQueries(['myReservations']);
    },
  });

  const handleCancel = async (id: string) => {
    try {
      await cancelMutation.mutateAsync(id);
      setMessage({ type: 'success', text: '예약이 취소되었습니다.' });
    } catch {
      setMessage({ type: 'error', text: '취소에 실패했습니다.' });
    }
  };

  const [activeReservation, setActiveReservation] = useState<string | null>(null);

  const dismissTooltip = useCallback(() => setActiveReservation(null), []);

  useEffect(() => {
    if (!activeReservation) return;
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') dismissTooltip(); };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('click', dismissTooltip);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('click', dismissTooltip);
    };
  }, [activeReservation, dismissTooltip]);

  const getRoomName = (roomId: string) => rooms.find(r => r.id === roomId)?.name ?? roomId;

  const [selectedSlot, setSelectedSlot] = useState<{ roomId: string; startTime: string; endTime: string } | null>(null);

  const SLOT_COUNT = TOTAL_MINUTES / 30;

  const getSlotTime = (slotIndex: number) => {
    const min = slotIndex * 30;
    const h = TIMELINE_START + Math.floor(min / 60);
    const m = min % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  const isSlotReserved = (roomId: string, slotIndex: number) => {
    const slotStart = getSlotTime(slotIndex);
    const slotEnd = getSlotTime(slotIndex + 1);
    return reservations.some(
      r => r.roomId === roomId && r.start < slotEnd && r.end > slotStart
    );
  };

  return (
    <div css={css`background: ${colors.white}; padding-bottom: 40px;`}>
      <Top.Top03 css={css`padding-left: 24px; padding-right: 24px;`}>
        회의실 예약
      </Top.Top03>
      <div css={css`padding: 0 24px;`}>
        <Text typography="t7" color={colors.grey400}>
          현황을 확인하고, 원하는 시간대에 예약해보세요
        </Text>
      </div>

      <Spacing size={24} />

      {/* 날짜 선택 */}
      <div css={css`padding: 0 24px;`}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          날짜 선택
        </Text>
        <Spacing size={16} />
        <div css={css`display: flex; flex-direction: column; gap: 6px;`}>
          <input
            type="date"
            value={date}
            min={formatDate(new Date())}
            onChange={e => setDate(e.target.value)}
            aria-label="날짜"
            css={inputFieldCss}
          />
        </div>
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {/* 예약 현황 타임라인 */}
      <div css={css`padding: 0 24px;`}>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 현황
        </Text>
        <Spacing size={16} />

        <div css={css`background: ${colors.grey50}; border-radius: 14px; padding: 16px;`}>
          {/* 시간 헤더 */}
          <div css={css`display: flex; align-items: flex-end; margin-bottom: 8px;`}>
            <div css={css`width: 80px; flex-shrink: 0; padding-right: 8px;`} />
            <div css={css`flex: 1; position: relative; height: 18px;`}>
              {HOUR_LABELS.map(t => {
                const left = (timeToMinutes(t) / TOTAL_MINUTES) * 100;
                return (
                  <Text
                    key={t}
                    typography="t7"
                    fontWeight="regular"
                    color={colors.grey400}
                    css={css`
                      position: absolute; left: ${left}%; transform: translateX(-50%);
                      font-size: 10px; letter-spacing: -0.3px;
                    `}
                  >
                    {t.slice(0, 2)}
                  </Text>
                );
              })}
            </div>
          </div>

          {/* 회의실별 타임라인 */}
          {rooms.map((room, index) => {
            const roomReservations = reservations.filter(r => r.roomId === room.id);
            return (
              <div
                key={room.id}
                css={css`display: flex; align-items: center; height: 32px; ${index > 0 ? 'margin-top: 4px;' : ''}`}
              >
                <div css={css`width: 80px; flex-shrink: 0; padding-right: 8px;`}>
                  <Text typography="t7" fontWeight="medium" color={colors.grey700} ellipsisAfterLines={1}
                    css={css`font-size: 12px;`}
                  >
                    {room.name}
                  </Text>
                </div>
                <div css={css`flex: 1; height: 24px; display: flex; border-radius: 6px; overflow: visible; position: relative;`}>
                  {Array.from({ length: SLOT_COUNT }, (_, i) => {
                    const slotStart = getSlotTime(i);
                    const slotEnd = getSlotTime(i + 1);
                    const reserved = isSlotReserved(room.id, i);
                    const reservation = reserved
                      ? roomReservations.find(r => r.start < slotEnd && r.end > slotStart)
                      : null;
                    const isActive = reservation ? activeReservation === reservation.id : false;
                    // 예약 블록의 첫 슬롯인지 확인 (툴팁은 첫 슬롯에서만 표시)
                    const isFirstSlotOfReservation = reservation && reservation.start >= slotStart && reservation.start < slotEnd;
                    // 선택 범위에 포함되는지 확인
                    const isInSelection = selectedSlot?.roomId === room.id
                      && slotStart >= selectedSlot.startTime && slotEnd <= selectedSlot.endTime;

                    return (
                      <div
                        key={i}
                        css={css`
                          flex: 1; height: 100%; position: relative;
                          ${i === 0 ? 'border-radius: 6px 0 0 6px;' : ''}
                          ${i === SLOT_COUNT - 1 ? 'border-radius: 0 6px 6px 0;' : ''}
                          background: ${reserved
                            ? colors.blue400
                            : isInSelection
                              ? colors.blue100
                              : colors.white};
                          opacity: ${reserved && !isActive ? 0.75 : 1};
                          cursor: ${reserved ? 'default' : 'pointer'};
                          transition: background 0.1s;
                          ${!reserved ? `&:hover { background: ${isInSelection ? colors.blue100 : colors.grey100}; }` : ''}
                          border-right: 1px solid ${colors.grey100};
                          &:last-child { border-right: none; }
                        `}
                        onMouseEnter={() => { if (reservation) setActiveReservation(reservation.id); }}
                        onMouseLeave={() => { if (reservation && activeReservation === reservation.id) setActiveReservation(null); }}
                        onClick={e => {
                          e.stopPropagation();
                          if (reserved) {
                            if (reservation) setActiveReservation(isActive ? null : reservation.id);
                          } else if (!selectedSlot || selectedSlot.roomId !== room.id) {
                            // 새 선택 시작
                            setSelectedSlot({ roomId: room.id, startTime: slotStart, endTime: slotEnd });
                          } else if (isInSelection && selectedSlot.startTime === slotStart && selectedSlot.endTime === slotEnd) {
                            // 단일 셀 재클릭 → 선택 해제
                            setSelectedSlot(null);
                          } else {
                            // 같은 방에서 범위 확장: 기존 선택과 클릭한 셀 중 min/max로 범위 설정
                            const newStart = slotStart < selectedSlot.startTime ? slotStart : selectedSlot.startTime;
                            const newEnd = slotEnd > selectedSlot.endTime ? slotEnd : selectedSlot.endTime;
                            setSelectedSlot({ roomId: room.id, startTime: newStart, endTime: newEnd });
                          }
                        }}
                      >
                        {isActive && reservation && isFirstSlotOfReservation && (
                          <div
                            role="tooltip"
                            css={css`
                              position: absolute; top: 100%; left: 50%; transform: translateX(-50%); margin-top: 6px;
                              background: ${colors.grey900}; color: ${colors.white}; padding: 8px 12px;
                              border-radius: 8px; font-size: 12px; white-space: nowrap; z-index: 10;
                              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12); line-height: 1.6;
                            `}
                          >
                            <div>{reservation.start} ~ {reservation.end}</div>
                            <div>{reservation.attendees}명</div>
                            {reservation.equipment.length > 0 && (
                              <div>{reservation.equipment.map(e => EQUIPMENT_LABELS[e]).join(', ')}</div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {/* 메시지 배너 */}
      {message && (
        <div css={css`padding: 0 24px;`}>
          <AlertBanner type={message.type} text={message.text} onDismiss={() => setMessage(null)} />
          <Spacing size={12} />
        </div>
      )}

      {/* 내 예약 목록 */}
      <div css={css`padding: 0 24px;`}>
        <div css={css`display: flex; align-items: baseline; gap: 6px;`}>
          <Text typography="t5" fontWeight="bold" color={colors.grey900}>
            내 예약
          </Text>
          {myReservationList.length > 0 && (
            <Text typography="t7" fontWeight="medium" color={colors.grey500}>
              {myReservationList.length}건
            </Text>
          )}
        </div>
        <Spacing size={16} />

        {myReservationList.length === 0 ? (
          <div css={css`padding: 40px 0; text-align: center; background: ${colors.grey50}; border-radius: 14px;`}>
            <Text typography="t6" color={colors.grey500}>
              예약 내역이 없습니다.
            </Text>
          </div>
        ) : (
          <div css={css`display: flex; flex-direction: column; gap: 10px;`}>
            {myReservationList.map(res => (
              <div
                key={res.id}
                css={css`padding: 14px 16px; border-radius: 14px; background: ${colors.grey50}; border: 1px solid ${colors.grey200};`}
              >
                <ListRow
                  contents={
                    <ListRow.Text2Rows
                      top={getRoomName(res.roomId)}
                      topProps={{ typography: 't6', fontWeight: 'bold', color: colors.grey900 }}
                      bottom={`${res.date} ${res.start}~${res.end} · ${res.attendees}명 · ${res.equipment.map(e => EQUIPMENT_LABELS[e]).join(', ') || '장비 없음'}`}
                      bottomProps={{ typography: 't7', color: colors.grey600 }}
                    />
                  }
                  right={
                    <Button
                      type="danger"
                      style="weak"
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm('정말 취소하시겠습니까?')) {
                          handleCancel(res.id);
                        }
                      }}
                    >
                      취소
                    </Button>
                  }
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {/* 예약하기 버튼 */}
      <StickyBottomCTA>
        <Button display="full" onClick={() => {
          const params = new URLSearchParams({ date });
          if (selectedSlot) {
            params.set('startTime', selectedSlot.startTime);
            params.set('endTime', selectedSlot.endTime);
            params.set('roomId', selectedSlot.roomId);
          }
          navigate(`/booking?${params.toString()}`);
        }}>
          {selectedSlot
            ? `${getRoomName(selectedSlot.roomId)} ${selectedSlot.startTime}~${selectedSlot.endTime} 예약하기`
            : '예약하기'}
        </Button>
      </StickyBottomCTA>
    </div>
  );
}
