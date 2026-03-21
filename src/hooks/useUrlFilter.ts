import { useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';

interface UseUrlFilterOptions<T> {
  searchFilterKeys?: readonly (keyof T)[];
  selectFilterKeys?: readonly (keyof T)[];
  initialFilterState: T;
}

type ResolvedFilterOptions<T> = Required<UseUrlFilterOptions<T>>;

export function useUrlFilter<T>(options: UseUrlFilterOptions<T>) {
  const [searchParams, setSearchParams] = useSearchParams();
  const resolved = useRef<ResolvedFilterOptions<T>>({
    searchFilterKeys: options.searchFilterKeys ?? [],
    selectFilterKeys: options.selectFilterKeys ?? [],
    initialFilterState: options.initialFilterState,
  });

  const filterOption = useMemo(
    () => parseFilters(searchParams, resolved.current),
    [searchParams],
  );

  const updateFilter = (value: Partial<T>) => {
    const merged = { ...filterOption, ...value };
    setSearchParams((prev) => serializeFilters(prev, merged, resolved.current));
  };

  const clearFilter = (filterKey: string) => {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);
      params.delete(filterKey);
      return params;
    });
  };

  const clearAllFilters = () => {
    setSearchParams((prev) => deleteAllFilterKeys(prev, resolved.current));
  };

  return { filterOption, updateFilter, clearFilter, clearAllFilters };
}

function parseFilters<T>(
  searchParams: URLSearchParams,
  {
    searchFilterKeys,
    selectFilterKeys,
    initialFilterState,
  }: ResolvedFilterOptions<T>,
): T {
  const filters = { ...initialFilterState };

  searchFilterKeys.forEach((key) => {
    const value = searchParams.get(String(key));
    if (value) {
      filters[key] = value as T[keyof T];
    }
  });

  selectFilterKeys.forEach((key) => {
    const value = searchParams.get(String(key));
    if (value) {
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) {
          filters[key] = parsed as T[keyof T];
        }
      } catch {
        // invalid JSON — skip
      }
    }
  });

  return filters;
}

function serializeFilters<T>(
  prevParams: URLSearchParams,
  state: T,
  {
    searchFilterKeys,
    selectFilterKeys,
  }: ResolvedFilterOptions<T>,
): URLSearchParams {
  const params = new URLSearchParams(prevParams);

  searchFilterKeys.forEach((key) => {
    const value = state[key];
    if (typeof value === 'string' && value.trim() !== '') {
      params.set(String(key), value);
    } else {
      params.delete(String(key));
    }
  });

  selectFilterKeys.forEach((key) => {
    const items = state[key];
    if (Array.isArray(items) && items.length > 0) {
      params.set(String(key), JSON.stringify(items));
    } else {
      params.delete(String(key));
    }
  });

  return params;
}

function deleteAllFilterKeys<T>(
  prevParams: URLSearchParams,
  {
    searchFilterKeys,
    selectFilterKeys,
  }: ResolvedFilterOptions<T>,
): URLSearchParams {
  const params = new URLSearchParams(prevParams);
  [...searchFilterKeys, ...selectFilterKeys].forEach(
    (key) => params.delete(String(key)),
  );
  return params;
}
