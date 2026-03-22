import { css } from '@emotion/react';
import { Spacing, Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { Equipment } from 'shared/constants/reservation';
import { DateInput } from './DateInput';
import { TimeRangeSelect } from './TimeRangeSelect';
import { AttendeesFloorSelect } from './AttendeesFloorSelect';
import { EquipmentSelector } from './EquipmentSelector';

interface FilterPanelProps {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: Equipment[];
  preferredFloor: number | null;
  floors: number[];
  validationError: string | null;
  onDateChange: (date: string) => void;
  onStartTimeChange: (time: string) => void;
  onEndTimeChange: (time: string) => void;
  onAttendeesChange: (count: number) => void;
  onEquipmentChange: (equipment: Equipment[]) => void;
  onFloorChange: (floor: number | null) => void;
}

export function FilterPanel({
  date,
  startTime,
  endTime,
  attendees,
  equipment,
  preferredFloor,
  floors,
  validationError,
  onDateChange,
  onStartTimeChange,
  onEndTimeChange,
  onAttendeesChange,
  onEquipmentChange,
  onFloorChange,
}: FilterPanelProps) {
  return (
    <>
      <div
        css={css`
          padding: 0 24px;
        `}
      >
        <Text typography="t5" fontWeight="bold" color={colors.grey900}>
          예약 조건
        </Text>
        <Spacing size={16} />

        <DateInput date={date} onDateChange={onDateChange} />
        <Spacing size={14} />

        <TimeRangeSelect
          startTime={startTime}
          endTime={endTime}
          onStartTimeChange={onStartTimeChange}
          onEndTimeChange={onEndTimeChange}
        />
        <Spacing size={14} />

        <AttendeesFloorSelect
          attendees={attendees}
          preferredFloor={preferredFloor}
          floors={floors}
          onAttendeesChange={onAttendeesChange}
          onFloorChange={onFloorChange}
        />
        <Spacing size={14} />

        <EquipmentSelector equipment={equipment} onEquipmentChange={onEquipmentChange} />
      </div>

      {validationError && (
        <div
          css={css`
            padding: 0 24px;
          `}
        >
          <Spacing size={8} />
          <span
            css={css`
              color: ${colors.red500};
              font-size: 14px;
            `}
            role="alert"
          >
            {validationError}
          </span>
        </div>
      )}
    </>
  );
}
