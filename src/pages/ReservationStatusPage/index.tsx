import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Text, Spacing } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { ToastMessage } from '@/app/provider';
import {
  dateUtils,
  Layout,
  ReservationStatusMyList,
  ReservationStatusTimeTable,
  useReservationRepository,
  useReservationAuthRepository,
  useRoomRepository,
  type Reservation,
} from '@/domain/reservation';
import { InputBox } from '@/components';
import { pages } from '@/constants';

export function ReservationStatusPage() {
  const navigate = useNavigate();
  const { updateMessage } = ToastMessage.ConsumerAction();

  // local state
  const [date, setDate] = useState(dateUtils.formatDate(new Date()));

  // repository
  const { rooms } = useRoomRepository();
  const { reservations } = useReservationRepository({ date });
  const { myReservationList, cancelReservation } = useReservationAuthRepository();

  const handleCancel = async (reservation: Reservation) => {
    await cancelReservation(reservation)
      .then(() => updateMessage({ type: 'success', text: '예약이 취소되었습니다.' }))
      .catch(() => updateMessage({ type: 'error', text: '취소에 실패했습니다.' }));
  };

  return (
    <Layout>
      <Layout.Header>회의실 예약</Layout.Header>

      {/* 날짜 선택 */}
      <Layout.Content>
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          날짜 선택
        </Text>
        <Spacing size={16} />
        <InputBox
          type="date"
          value={date}
          min={dateUtils.formatDate(new Date())}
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

      {/* 내 예약 목록 */}
      <Layout.Content>
        <ReservationStatusMyList rooms={rooms} reservations={myReservationList} handleCancel={handleCancel} />
      </Layout.Content>

      <Layout.Divider />

      {/* 예약하기 버튼 */}
      <Layout.Content>
        <Button display="full" onClick={() => navigate(pages.reservation.booking)}>
          예약하기
        </Button>
      </Layout.Content>
      <Spacing size={24} />
    </Layout>
  );
}
