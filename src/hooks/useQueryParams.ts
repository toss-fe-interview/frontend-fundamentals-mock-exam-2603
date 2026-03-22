import { useSearchParams } from 'react-router-dom';
import { z } from 'zod';

// 1. 업데이트용 타입 (분리 및 명명)
type QueryParamValue = string | number | boolean | null | undefined;
type QueryParamUpdate<T> = Partial<Record<keyof T, QueryParamValue>>;

// 2. 옵션 타입 정의
type UseQueryParamsOptions<T extends z.ZodObject> = {
  schema: T;
};

const useQueryParams = <T extends z.ZodObject>({ schema }: UseQueryParamsOptions<T>) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramsObject = Object.fromEntries(searchParams.entries());

  // Zod 타입 추론 및 검증
  type ParsedData = z.infer<T>;
  const result = schema.safeParse(paramsObject);
  const params = (result.success ? result.data : {}) as ParsedData;

  const setParams = (newParams: QueryParamUpdate<ParsedData>) => {
    const nextParams = new URLSearchParams(searchParams);

    Object.entries(newParams).forEach(([key, value]) => {
      if (value === null || value === undefined) {
        nextParams.delete(key);
      } else {
        nextParams.set(key, String(value));
      }
    });

    setSearchParams(nextParams, { replace: true });
  };

  return { params, setParams };
};

export default useQueryParams;
