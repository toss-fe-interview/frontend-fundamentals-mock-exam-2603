import { css } from '@emotion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Top, Spacing, Border, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { useCreateReservationMutation } from 'queries/create-reservation-mutation-options';
import { useBookingDate } from 'hooks/use-booking-date';
import { useBookingStartTime, useBookingEndTime } from 'hooks/use-booking-time';
import { useBookingAttendees } from 'hooks/use-booking-attendees';
import { useBookingEquipment } from 'hooks/use-booking-equipment';
import { BookingFilters } from 'components/BookingFilters';
import { AvailableRoomList } from 'components/AvailableRoomList';

export function RoomBookingPage() {
  const navigate = useNavigate();
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const createMutation = useCreateReservationMutation({
    onSuccess: () => navigate('/', { state: { message: '예약이 완료되었습니다!' } }),
    onError: (msg) => { setErrorMessage(msg); setSelectedRoomId(null); },
  });

  const [date] = useBookingDate();
  const [startTime] = useBookingStartTime();
  const [endTime] = useBookingEndTime();
  const [attendees] = useBookingAttendees();
  const [equipment] = useBookingEquipment();

  const handleBook = () => {
    if (!selectedRoomId) {
      setErrorMessage('회의실을 선택해주세요.');
      return;
    }
    if (!startTime || !endTime) {
      setErrorMessage('시작 시간과 종료 시간을 선택해주세요.');
      return;
    }
    createMutation.mutate({
      roomId: selectedRoomId,
      date,
      start: startTime,
      end: endTime,
      attendees,
      equipment,
    });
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

      {errorMessage && <ErrorBanner text={errorMessage} />}

      <Spacing size={24} />

      <BookingFilters onFilterChange={() => { setSelectedRoomId(null); setErrorMessage(null); }} />

      <Spacing size={24} />
      <Border size={8} />
      <Spacing size={24} />

      <AvailableRoomList
        selectedRoomId={selectedRoomId}
        onSelect={setSelectedRoomId}
        onBook={handleBook}
        isPending={createMutation.isPending}
      />

      <Spacing size={24} />
    </div>
  );
}


function ErrorBanner({ text }: { text: string }) {
  return (
    <div css={css`padding: 0 24px;`}>
      <Spacing size={12} />
      <div
        css={css`
          padding: 10px 14px; border-radius: 10px; background: ${colors.red50};
          display: flex; align-items: center; gap: 8px;
        `}
      >
        <Text typography="t7" fontWeight="medium" color={colors.red500}>{text}</Text>
      </div>
    </div>
  );
}
