import { useQuery, UseQueryOptions, QueryKey } from '@tanstack/react-query';

export function useSuspenseQuery<
  TQueryFnData = unknown,
  TError = unknown,
  TData = TQueryFnData,
  TQueryKey extends QueryKey = QueryKey,
>(
  options: Omit<UseQueryOptions<TQueryFnData, TError, TData, TQueryKey>, 'suspense'>
) {
  const result = useQuery({ ...options, suspense: true });

  return {
    ...result,
    data: result.data as TData,
  };
}
