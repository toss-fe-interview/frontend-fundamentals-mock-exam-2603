import { css } from '@emotion/react';
import { Text, Spacing, Select } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { ALL_EQUIPMENT, EQUIPMENT_LABELS, TIME_SLOTS } from '@/consts/rooms';
import { ReservationFormField } from '@/components/RoomReservationPage/ReservationFormField';

type Props = {
  minDate: string;
  date: string;
  onDateChange: (date: string) => void;
  startTime: string;
  onStartTimeChange: (time: string) => void;
  endTime: string;
  onEndTimeChange: (time: string) => void;
  attendees: number;
  onAttendeesChange: (attendees: number) => void;
  preferredFloor: number | null;
  onPreferredFloorChange: (floor: number | null) => void;
  equipment: string[];
  onEquipmentChange: (next: string[]) => void;
  floors: number[];
};

export function ReservationConditionForm({
  minDate,
  date,
  onDateChange,
  startTime,
  onStartTimeChange,
  endTime,
  onEndTimeChange,
  attendees,
  onAttendeesChange,
  preferredFloor,
  onPreferredFloorChange,
  equipment,
  onEquipmentChange,
  floors,
}: Props) {
  return (
    <div
      css={css`
        padding: 0 24px;
      `}
    >
      <Text typography="t5" fontWeight="bold" color={colors.grey900}>
        예약 조건
      </Text>
      <Spacing size={16} />

      <ReservationFormField
        title={
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
            날짜
          </Text>
        }
        content={
          <input
            type="date"
            value={date}
            min={minDate}
            onChange={event => onDateChange(event.target.value)}
            aria-label="날짜"
            css={css`
              box-sizing: border-box;
              font-size: 16px;
              font-weight: 500;
              line-height: 1.5;
              height: 48px;
              background-color: ${colors.grey50};
              border-radius: 12px;
              color: ${colors.grey800};
              width: 100%;
              border: 1px solid ${colors.grey200};
              padding: 0 16px;
              outline: none;
              transition: border-color 0.15s;
              &:focus {
                border-color: ${colors.blue500};
              }
            `}
          />
        }
      />
      <Spacing size={14} />

      <div
        css={css`
          display: flex;
          gap: 12px;
        `}
      >
        <ReservationFormField
          flex={1}
          title={
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
              시작 시간
            </Text>
          }
          content={
            <Select value={startTime} onChange={event => onStartTimeChange(event.target.value)} aria-label="시작 시간">
              <option value="">선택</option>
              {TIME_SLOTS.slice(0, -1).map(timeSlot => (
                <option key={timeSlot} value={timeSlot}>
                  {timeSlot}
                </option>
              ))}
            </Select>
          }
        />
        <ReservationFormField
          flex={1}
          title={
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
              종료 시간
            </Text>
          }
          content={
            <Select value={endTime} onChange={event => onEndTimeChange(event.target.value)} aria-label="종료 시간">
              <option value="">선택</option>
              {TIME_SLOTS.slice(1).map(timeSlot => (
                <option key={timeSlot} value={timeSlot}>
                  {timeSlot}
                </option>
              ))}
            </Select>
          }
        />
      </div>
      <Spacing size={14} />

      <div
        css={css`
          display: flex;
          gap: 12px;
        `}
      >
        <ReservationFormField
          flex={1}
          title={
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
              참석 인원
            </Text>
          }
          content={
            <input
              type="number"
              min={1}
              value={attendees}
              onChange={event => onAttendeesChange(Math.max(1, Number(event.target.value)))}
              aria-label="참석 인원"
              css={css`
                box-sizing: border-box;
                font-size: 16px;
                font-weight: 500;
                line-height: 1.5;
                height: 48px;
                background-color: ${colors.grey50};
                border-radius: 12px;
                color: ${colors.grey800};
                width: 100%;
                border: 1px solid ${colors.grey200};
                padding: 0 16px;
                outline: none;
                transition: border-color 0.15s;
                &:focus {
                  border-color: ${colors.blue500};
                }
              `}
            />
          }
        />
        <ReservationFormField
          flex={1}
          title={
            <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
              선호 층
            </Text>
          }
          content={
            <Select
              value={preferredFloor ?? ''}
              onChange={event => {
                const val = event.target.value;
                onPreferredFloorChange(val === '' ? null : Number(val));
              }}
              aria-label="선호 층"
            >
              <option value="">전체</option>
              {floors.map(floorNumber => (
                <option key={floorNumber} value={floorNumber}>
                  {floorNumber}층
                </option>
              ))}
            </Select>
          }
        />
      </div>
      <Spacing size={14} />

      <ReservationFormField
        gap={8}
        title={
          <Text as="label" typography="t7" fontWeight="medium" color={colors.grey600}>
            필요 장비
          </Text>
        }
        content={
          <div
            css={css`
              display: flex;
              gap: 8px;
              flex-wrap: wrap;
            `}
          >
            {ALL_EQUIPMENT.map(equipmentKey => {
              const selected = equipment.includes(equipmentKey);
              return (
                <button
                  key={equipmentKey}
                  type="button"
                  onClick={() => {
                    const next = selected
                      ? equipment.filter(item => item !== equipmentKey)
                      : [...equipment, equipmentKey];
                    onEquipmentChange(next);
                  }}
                  aria-label={EQUIPMENT_LABELS[equipmentKey]}
                  aria-pressed={selected}
                  css={css`
                    padding: 8px 16px;
                    border-radius: 20px;
                    border: 1px solid ${selected ? colors.blue500 : colors.grey200};
                    background: ${selected ? colors.blue50 : colors.grey50};
                    color: ${selected ? colors.blue600 : colors.grey700};
                    font-size: 14px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.15s;
                    &:hover {
                      border-color: ${selected ? colors.blue500 : colors.grey400};
                    }
                  `}
                >
                  {EQUIPMENT_LABELS[equipmentKey]}
                </button>
              );
            })}
          </div>
        }
      />
    </div>
  );
}
