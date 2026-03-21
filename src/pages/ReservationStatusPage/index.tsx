import { css } from '@emotion/react';
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Top, Spacing, Border, Button, Text, ListRow } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import type { Room, Reservation } from '_tosslib/server/types';
import { cancelReservation } from 'pages/remotes';
import { useRooms } from '../../hooks/useRooms';
import { useReservations } from '../../hooks/useReservations';
import { useMyReservations } from '../../hooks/useMyReservations';
import { EQUIPMENT_LABELS, TIME_SLOTS } from '../../constants';
import { formatDate } from '../../utils';
import { Section } from 'components/Section';
import { DatePicker } from 'components/DatePicker';
import { MessageBanner } from 'components/MessageBanner';
import { EmptyState } from 'components/EmptyState';

// 페이지 전용 상수 (타임라인에서만 사용)
const HOUR_LABELS = TIME_SLOTS.filter(t => t.endsWith(':00'));
const TIMELINE_START = 9;
const TIMELINE_END = 20;
const TOTAL_MINUTES = (TIMELINE_END - TIMELINE_START) * 60;

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return (h - TIMELINE_START) * 60 + m;
}

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const locationState = location.state as { message?: string } | null;
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    locationState?.message ? { type: 'success', text: locationState.message } : null
  );

  useEffect(() => {
    if (locationState?.message) {
      window.history.replaceState({}, '');
    }
  }, [locationState]);

  const [date, setDate] = useState(formatDate(new Date()));

  const { data: rooms = [] } = useRooms();
  const { data: reservations = [] } = useReservations(date);
  const { data: myReservationList = [] } = useMyReservations();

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

  const getRoomName = (roomId: string) =>
    rooms.find((r: Room) => r.id === roomId)?.name ?? roomId;

  return (
    <div
      css={css`
        background: ${colors.white};
        padding-bottom: 40px;
      `}
    >
      <Top.Top03
        css={css`
          padding-left: 24px;
          padding-right: 24px;
        `}
      >
        회의실 예약
      </Top.Top03>

      <Spacing size={24} />

      {/* 날짜 선택 */}
      <Section
        title="날짜 선택"
        children={
          <DatePicker value={date} onChange={setDate} />
        }
      />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {/* 예약 현황 타임라인 */}
      <Section
        title="예약 현황"
        children={
          <>
            <div
              css={css`
                background: ${colors.grey50};
                border-radius: 14px;
                padding: 16px;
              `}
            >
              {/* 시간 헤더 */}
              <div
                css={css`
                  display: flex;
                  align-items: flex-end;
                  margin-bottom: 8px;
                `}
              >
                <div
                  css={css`
                    width: 80px;
                    flex-shrink: 0;
                    padding-right: 8px;
                  `}
                />
                <div
                  css={css`
                    flex: 1;
                    position: relative;
                    height: 18px;
                  `}
                >
                  {HOUR_LABELS.map(t => {
                    const left = (timeToMinutes(t) / TOTAL_MINUTES) * 100;
                    return (
                      <Text
                        key={t}
                        typography="t7"
                        fontWeight="regular"
                        color={colors.grey400}
                        css={css`
                          position: absolute;
                          left: ${left}%;
                          transform: translateX(-50%);
                          font-size: 10px;
                          letter-spacing: -0.3px;
                        `}
                      >
                        {t.slice(0, 2)}
                      </Text>
                    );
                  })}
                </div>
              </div>

              {/* 회의실별 타임라인 */}
              {rooms.map((room: Room, index: number) => {
                const roomReservations = reservations.filter((r: Reservation) => r.roomId === room.id);
                return (
                  <div
                    key={room.id}
                    css={css`
                      display: flex;
                      align-items: center;
                      height: 32px;
                      ${index > 0 ? 'margin-top: 4px;' : ''}
                    `}
                  >
                    <div
                      css={css`
                        width: 80px;
                        flex-shrink: 0;
                        padding-right: 8px;
                      `}
                    >
                      <Text
                        typography="t7"
                        fontWeight="medium"
                        color={colors.grey700}
                        ellipsisAfterLines={1}
                        css={css`
                          font-size: 12px;
                        `}
                      >
                        {room.name}
                      </Text>
                    </div>
                    <div
                      css={css`
                        flex: 1;
                        height: 24px;
                        background: ${colors.white};
                        border-radius: 6px;
                        position: relative;
                        overflow: visible;
                      `}
                    >
                      {roomReservations.map((res: Reservation) => {
                        const left = (timeToMinutes(res.start) / TOTAL_MINUTES) * 100;
                        const width = ((timeToMinutes(res.end) - timeToMinutes(res.start)) / TOTAL_MINUTES) * 100;
                        const isActive = activeReservation === res.id;
                        return (
                          <div
                            key={res.id}
                            css={css`
                              position: absolute;
                              left: ${left}%;
                              width: ${width}%;
                              height: 100%;
                            `}
                          >
                            <div
                              role="button"
                              aria-label={`${room.name} ${res.start}-${res.end} 예약 상세`}
                              onClick={() => setActiveReservation(isActive ? null : res.id)}
                              css={css`
                                width: 100%;
                                height: 100%;
                                background: ${colors.blue400};
                                border-radius: 4px;
                                opacity: ${isActive ? 1 : 0.75};
                                cursor: pointer;
                                transition: opacity 0.15s;
                                &:hover {
                                  opacity: 1;
                                }
                              `}
                            />
                            {isActive && (
                              <div
                                role="tooltip"
                                css={css`
                                  position: absolute;
                                  top: 100%;
                                  left: 50%;
                                  transform: translateX(-50%);
                                  margin-top: 6px;
                                  background: ${colors.grey900};
                                  color: ${colors.white};
                                  padding: 8px 12px;
                                  border-radius: 8px;
                                  font-size: 12px;
                                  white-space: nowrap;
                                  z-index: 10;
                                  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
                                  line-height: 1.6;
                                `}
                              >
                                <div>
                                  {res.start} ~ {res.end}
                                </div>
                                <div>{res.attendees}명</div>
                                {res.equipment.length > 0 && (
                                  <div>{res.equipment.map((e: string) => EQUIPMENT_LABELS[e]).join(', ')}</div>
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
          </>
        }
      />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {/* 메시지 배너 */}
      {message && (
        <MessageBanner type={message.type} message={message.text} />
      )}

      {/* 내 예약 목록 */}
      <Section
        title="내 예약"
        children={
          <>
            {myReservationList.length === 0 ? (
              <EmptyState message="예약 내역이 없습니다." />
            ) : (
              <div
                css={css`
                  display: flex;
                  flex-direction: column;
                  gap: 10px;
                `}
              >
                {myReservationList.map((res: Reservation) => (
                  <div
                    key={res.id}
                    css={css`
                      padding: 14px 16px;
                      border-radius: 14px;
                      background: ${colors.grey50};
                      border: 1px solid ${colors.grey200};
                    `}
                  >
                    <ListRow
                      contents={
                        <ListRow.Text2Rows
                          top={getRoomName(res.roomId)}
                          topProps={{ typography: 't6', fontWeight: 'bold', color: colors.grey900 }}
                          bottom={`${res.date} ${res.start}~${res.end} · ${res.attendees}명 · ${
                            res.equipment.map((e: string) => EQUIPMENT_LABELS[e]).join(', ') || '장비 없음'
                          }`}
                          bottomProps={{ typography: 't7', color: colors.grey600 }}
                        />
                      }
                      right={
                        <Button
                          type="danger"
                          style="weak"
                          size="small"
                          onClick={e => {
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
          </>
        }
      />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {/* 예약하기 버튼 */}
      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <Button display="full" onClick={() => navigate('/booking')}>
          예약하기
        </Button>
      </div>

      <Spacing size={24} />
    </div>
  );
}
