import { Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { useSuspenseMyReservations } from 'hooks/queries';

export function MyReservationCount() {
  const { data: myReservations } = useSuspenseMyReservations();

  if (myReservations.length === 0) return null;

  return (
    <Text typography="t7" fontWeight="medium" color={colors.grey500}>
      {myReservations.length}건
    </Text>
  );
}
