import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

type Parser<T> = {
  parse: (value: string | null) => T;
  serialize: (value: T) => string | null;
};

export const parseAsString: Parser<string | null> = {
  parse: (value) => value,
  serialize: (value) => value,
};

export const parseAsInteger: Parser<number | null> = {
  parse: (value) => (value != null ? Number(value) : null),
  serialize: (value) => (value != null ? String(value) : null),
};

export const parseAsStringWithDefault = (defaultValue: string): Parser<string> => ({
  parse: (value) => value ?? defaultValue,
  serialize: (value) => (value === defaultValue ? null : value),
});

export const parseAsIntegerWithDefault = (defaultValue: number): Parser<number> => ({
  parse: (value) => (value != null ? Number(value) : defaultValue),
  serialize: (value) => (value === defaultValue ? null : String(value)),
});

export const parseAsCommaSeparatedList: Parser<string[]> = {
  parse: (value) => (value ? value.split(',').filter(Boolean) : []),
  serialize: (value) => (value.length > 0 ? value.join(',') : null),
};

export function useRemoveQueryParam() {
  const [, setSearchParams] = useSearchParams();

  return useCallback(
    (...keys: string[]) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          keys.forEach(key => next.delete(key));
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );
}

interface SetValueOptions {
  clearKeys?: string[];
}

export function useQueryState<T>(key: string, parser: Parser<T>): [T, (value: T, options?: SetValueOptions) => void] {
  const [searchParams, setSearchParams] = useSearchParams();

  const value = parser.parse(searchParams.get(key));

  const setValue = useCallback(
    (newValue: T, options?: SetValueOptions) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          const serialized = parser.serialize(newValue);
          if (serialized == null) {
            next.delete(key);
          } else {
            next.set(key, serialized);
          }
          options?.clearKeys?.forEach(k => next.delete(k));
          return next;
        },
        { replace: true }
      );
    },
    [key, parser, setSearchParams]
  );

  return [value, setValue];
}
