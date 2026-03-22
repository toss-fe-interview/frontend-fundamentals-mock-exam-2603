import { css } from '@emotion/react';
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Top, Spacing, Border, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { getRooms } from '@/apis/meetingRoom';
import { getReservations, getMyReservations, cancelReservation } from '@/apis/reservation';
import { EQUIPMENT_LABELS } from '@/consts/rooms';
import { formatDate } from '@/utils/formatDate';
import { getReservationSuccessMessage } from '@/utils/reservation';
import { ReservationEntryButton } from '@/components/ReservationStatusPage/ReservationEntryButton';
import { DatePicker } from '@/components/ReservationStatusPage/DatePicker';
import { MyReservations } from '@/components/ReservationStatusPage/MyReservations';
import { ReservationStatusSection } from '@/components/ReservationStatusPage/ReservationStatusSection';
import { ReservationTimeline } from '@/components/ReservationStatusPage/ReservationTimeline';
import { StatusMessageBanner } from '@/components/ReservationStatusPage/StatusMessageBanner';

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [date, setDate] = useState(formatDate(new Date()));

  const initialSuccessMessage = getReservationSuccessMessage(location.state);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    initialSuccessMessage ? { type: 'success', text: initialSuccessMessage } : null
  );

  useEffect(() => {
    if (getReservationSuccessMessage(location.state) !== null) window.history.replaceState({}, '');
  }, [location.state]);

  const { data: rooms = [] } = useQuery(['rooms'], getRooms);
  const { data: reservations = [] } = useQuery(['reservations', date], () => getReservations(date), {
    enabled: !!date,
  });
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

  const getRoomName = (roomId: string) => rooms.find(room => room.id === roomId)?.name ?? roomId;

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

      <ReservationStatusSection
        title={
          <Text typography="t5" fontWeight="bold" color={colors.grey900}>
            날짜 선택
          </Text>
        }
        content={<DatePicker value={date} min={formatDate(new Date())} onChange={setDate} />}
      />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <ReservationStatusSection
        title={
          <Text typography="t5" fontWeight="bold" color={colors.grey900}>
            예약 현황
          </Text>
        }
        content={
          <ReservationTimeline
            rooms={rooms}
            reservations={reservations}
            equipmentLabels={EQUIPMENT_LABELS}
            activeReservationId={activeReservation}
            onToggleReservation={setActiveReservation}
          />
        }
      />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <StatusMessageBanner message={message} />

      <ReservationStatusSection
        title={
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
            {myReservationList.length > 0 && (
              <Text typography="t7" fontWeight="medium" color={colors.grey500}>
                {myReservationList.length}건
              </Text>
            )}
          </div>
        }
        content={
          <MyReservations items={myReservationList} resolveRoomName={getRoomName} onRequestCancel={handleCancel} />
        }
      />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <ReservationEntryButton onClick={() => navigate('/booking')} />

      <Spacing size={24} />
    </div>
  );
}
