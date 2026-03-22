import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import qs from 'qs';
import { z } from 'zod';
import { ALL_EQUIPMENT } from '../../../reservation/equipment';
import { createTimeSlots, TIMELINE_END, TIMELINE_START } from '../../../reservation/schedule';
import { formatDate } from '../../../utils';

type BookingFilter = {
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  equipment: typeof ALL_EQUIPMENT;
  preferredFloor: number | null;
};

type BookingFilterConstraint = {
  floor: number[];
  date: Date;
};

const TIME_SLOTS = createTimeSlots(TIMELINE_START, TIMELINE_END);
const START_TIME_SLOTS = TIME_SLOTS.slice(0, -1);
const END_TIME_SLOTS = TIME_SLOTS.slice(1);
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const getFirstQueryValue = (value: unknown) => {
  if (typeof value === 'string') {
    return value;
  }

  if (Array.isArray(value)) {
    return typeof value[0] === 'string' ? value[0] : undefined;
  }

  return undefined;
};

const getQueryValues = (value: unknown) => {
  if (typeof value === 'string') {
    return value.split(',').filter(Boolean);
  }

  if (Array.isArray(value)) {
    return value.flatMap(item => (typeof item === 'string' ? item.split(',').filter(Boolean) : []));
  }

  return [];
};

export const createBookingFilterSchema = (constraint: BookingFilterConstraint) => {
  const today = formatDate(constraint.date);

  return z
    .object({
      date: z.preprocess(
        getFirstQueryValue,
        z
          .string()
          .regex(DATE_PATTERN)
          .refine(value => value >= today)
          .catch(today)
      ),
      startTime: z.preprocess(
        value => getFirstQueryValue(value) ?? '',
        z
          .string()
          .refine(value => value === '' || START_TIME_SLOTS.includes(value))
          .catch('')
      ),
      endTime: z.preprocess(
        value => getFirstQueryValue(value) ?? '',
        z
          .string()
          .refine(value => value === '' || END_TIME_SLOTS.includes(value))
          .catch('')
      ),
      attendees: z.preprocess(value => getFirstQueryValue(value) ?? '', z.coerce.number().int().min(1).catch(1)),
      equipment: z.preprocess(
        value =>
          getQueryValues(value).filter(
            (item): item is (typeof ALL_EQUIPMENT)[number] =>
              ALL_EQUIPMENT.includes(item as (typeof ALL_EQUIPMENT)[number])
          ),
        z.array(z.enum(ALL_EQUIPMENT)).transform(value => Array.from(new Set(value)))
      ),
      floor: z.preprocess(
        value => {
          const floor = getFirstQueryValue(value);

          if (floor == null || floor === '') {
            return null;
          }

          return Number(floor);
        },
        z
          .number()
          .int()
          .refine(value => constraint.floor.length === 0 || constraint.floor.includes(value))
          .nullable()
          .catch(null)
      ),
    })
    .transform(
      ({ floor, ...value }): BookingFilter => ({
        ...value,
        equipment: value.equipment,
        preferredFloor: floor,
      })
    );
};

const parseBookingFilter = (queryString: string, constraint: BookingFilterConstraint) =>
  createBookingFilterSchema(constraint).parse(
    qs.parse(queryString, {
      ignoreQueryPrefix: true,
    })
  );

export const useBookingFilter = (constraint: BookingFilterConstraint) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryString = searchParams.toString();
  const constraintKey = `${formatDate(constraint.date)}|${constraint.floor.join(',')}`;

  const normalizedFromUrl = useMemo(
    () => parseBookingFilter(queryString, constraint),
    [constraintKey, queryString]
  );

  const [value, setValue] = useState<BookingFilter>(normalizedFromUrl);

  useEffect(() => {
    setValue(normalizedFromUrl);
  }, [normalizedFromUrl]);

  useEffect(() => {
    const nextQuery = qs.stringify(
      {
        date: value.date,
        startTime: value.startTime || undefined,
        endTime: value.endTime || undefined,
        attendees: value.attendees > 1 ? value.attendees : undefined,
        equipment: value.equipment.length > 0 ? value.equipment.join(',') : undefined,
        floor: value.preferredFloor ?? undefined,
      },
      {
        skipNulls: true,
      }
    );

    if (nextQuery !== queryString) {
      setSearchParams(nextQuery, { replace: true });
    }
  }, [queryString, setSearchParams, value]);

  return {
    value,
    updateValue: (patch: Partial<BookingFilter>) => {
      setValue(previous => ({
        ...previous,
        ...patch,
      }));
    },
    setValue,
  };
};
