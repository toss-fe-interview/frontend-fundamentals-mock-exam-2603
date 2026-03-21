import { useSearchParams } from 'react-router-dom';

/** date 쿼리 파라미터를 읽는다. 상위에서 존재를 보장해야 한다. */
export function useDateParam(): string {
  const [searchParams] = useSearchParams();
  const date = searchParams.get('date');
  if (!date) throw new Error('date param is required');
  return date;
}
