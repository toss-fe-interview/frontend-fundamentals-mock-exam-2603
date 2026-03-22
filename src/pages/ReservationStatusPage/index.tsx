import { css } from '@emotion/react';
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import { useQuery } from '@tanstack/react-query';
import { Top, Spacing, Border, Button, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { getRooms, getReservations } from 'pages/remotes';
import { DatePicker } from 'pages/components/DatePicker';
import { Timeline } from 'pages/components/ReservationTimeline';
import { MyReservations } from 'pages/components/MyReservations';
import { ReservationCard } from 'pages/components/ReservationCard';

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [date, setDate] = useState(formatDate(new Date()));

  const locationState = location.state as { message?: string } | null;
  const [successMessage] = useState(locationState?.message ?? null);

  useEffect(() => {
    if (locationState?.message) {
      window.history.replaceState({}, '');
    }
  }, [locationState]);

  const { data: rooms = [] } = useQuery(['rooms'], getRooms);
  const { data: reservations = [] } = useQuery(['reservations', date], () => getReservations(date), {
    enabled: !!date,
  });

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
      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          날짜 선택
        </Text>
        <Spacing size={16} />
        <DatePicker value={date} onChange={setDate} />
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {/* 예약 현황 타임라인 */}
      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 현황
        </Text>
        <Spacing size={16} />

        <Timeline>
          <Timeline.HourHeader />
          {rooms.map((room: { id: string; name: string }) => {
            const roomReservations = reservations.filter((r: { roomId: string }) => r.roomId === room.id);
            return (
              <Timeline.RoomRow key={room.id} roomName={room.name}>
                {roomReservations.map(
                  (res: { id: string; start: string; end: string; attendees: number; equipment: string[] }) => (
                    <Timeline.ReservationBlock
                      key={res.id}
                      roomName={room.name}
                      start={res.start}
                      end={res.end}
                      attendees={res.attendees}
                      equipment={res.equipment}
                    />
                  )
                )}
              </Timeline.RoomRow>
            );
          })}
        </Timeline>
      </div>

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      {/* 예약 성공 메시지 */}
      {successMessage && (
        <div
          css={css`
            padding: 0 24px;
          `}
        >
          <div
            css={css`
              padding: 10px 14px;
              border-radius: 10px;
              background: ${colors.blue50};
              display: flex;
              align-items: center;
              gap: 8px;
            `}
          >
            <Text typography="t7" fontWeight="medium" color={colors.blue600}>
              {successMessage}
            </Text>
          </div>
          <Spacing size={12} />
        </div>
      )}

      {/* 내 예약 목록 */}
      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <MyReservations>
          {({ myReservations, getRoomName, handleCancel, cancelMessage }) => (
            <>
              {/* 취소 결과 메시지 */}
              {cancelMessage && (
                <div
                  css={css`
                    padding: 10px 14px;
                    border-radius: 10px;
                    background: ${cancelMessage.type === 'success' ? colors.blue50 : colors.red50};
                    margin-bottom: 12px;
                  `}
                >
                  <Text
                    typography="t7"
                    fontWeight="medium"
                    color={cancelMessage.type === 'success' ? colors.blue600 : colors.red500}
                  >
                    {cancelMessage.text}
                  </Text>
                </div>
              )}

              {/* 헤더 */}
              <div
                css={css`
                  display: flex;
                  align-items: baseline;
                  gap: 6px;
                `}
              >
                <Text typography="t5" fontWeight="bold" color={colors.grey900}>
                  내 예약
                </Text>
                {myReservations.length > 0 && (
                  <Text typography="t7" fontWeight="medium" color={colors.grey500}>
                    {myReservations.length}건
                  </Text>
                )}
              </div>
              <Spacing size={16} />

              {/* 목록 */}
              {myReservations.length === 0 ? (
                <div
                  css={css`
                    padding: 40px 0;
                    text-align: center;
                    background: ${colors.grey50};
                    border-radius: 14px;
                  `}
                >
                  <Text typography="t6" color={colors.grey500}>
                    예약 내역이 없습니다.
                  </Text>
                </div>
              ) : (
                <div
                  css={css`
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                  `}
                >
                  {myReservations.map(res => (
                    <ReservationCard
                      key={res.id}
                      roomName={getRoomName(res.roomId)}
                      date={res.date}
                      time={`${res.start}~${res.end}`}
                      attendees={res.attendees}
                      equipment={res.equipment}
                      onCancel={() => handleCancel(res.id)}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </MyReservations>
      </div>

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
