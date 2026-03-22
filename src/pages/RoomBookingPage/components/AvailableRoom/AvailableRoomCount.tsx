import { Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import type { FilterValues } from '../BookingFilter/BookingFilterForm';
import { useAvailableRooms } from '../../hooks/useAvailableRooms';

interface AvailableRoomCountProps {
  filters: FilterValues;
}

export function AvailableRoomCount({ filters }: AvailableRoomCountProps) {
  const availableRooms = useAvailableRooms(filters);

  return (
    <Text typography="t7" fontWeight="medium" color={colors.grey500}>
      {availableRooms.length}개
    </Text>
  );
}
