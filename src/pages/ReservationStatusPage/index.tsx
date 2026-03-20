import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Text, Spacing } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { getRooms, getReservations, getMyReservations, cancelReservation } from 'pages/remotes';
import { ReservationStatusMyList, ReservationStatusTimeTable } from '@/domain/reservation';
import { InputBox, Layout, MessageBox } from '@/components';

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const location = useLocation(); // TODO: 공부하기
  const queryClient = useQueryClient();
  const [date, setDate] = useState(formatDate(new Date()));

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

  return (
    <Layout>
      <Layout.Header>회의실 예약</Layout.Header>

      <Spacing size={24} />

      {/* 날짜 선택 */}
      <Layout.Content>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          날짜 선택
        </Text>
        <Spacing size={16} />
        <InputBox
          type="date"
          value={date}
          min={formatDate(new Date())}
          onChange={e => setDate(e.target.value)}
          aria-label="날짜"
        />
      </Layout.Content>

      <Layout.Divider />

      {/* 예약 현황 타임라인 */}
      <Layout.Content>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 현황
        </Text>
        <Spacing size={16} />
        <ReservationStatusTimeTable rooms={rooms} reservations={reservations} />
      </Layout.Content>

      <Layout.Divider />

      {/* 메시지 배너 */}
      {message && (
        <>
          <MessageBox type={message.type}>{message.text}</MessageBox>
          <Spacing size={12} />
        </>
      )}

      {/* 내 예약 목록 */}
      <Layout.Content>
        <ReservationStatusMyList rooms={rooms} reservations={myReservationList} handleCancel={handleCancel} />
      </Layout.Content>

      <Layout.Divider />

      {/* 예약하기 버튼 */}
      <Layout.Content>
        <Button display="full" onClick={() => navigate('/booking')}>
          예약하기
        </Button>
      </Layout.Content>
      <Spacing size={24} />
    </Layout>
  );
}
