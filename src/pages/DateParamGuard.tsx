import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router-dom';
import { formatDate } from 'pages/utils';

/** date 쿼리 파라미터를 읽는다. 상위에서 존재를 보장해야 한다. */
export function useDateParam(): string {
  const [searchParams] = useSearchParams();
  const date = searchParams.get('date');
  if (!date) throw new Error('date param is required');
  return date;
}

export function DateParamGuard() {
  const [searchParams] = useSearchParams();
  const location = useLocation();

  if (!searchParams.has('date')) {
    const params = new URLSearchParams(searchParams);
    params.set('date', formatDate(new Date()));
    return <Navigate to={`${location.pathname}?${params}`} replace state={location.state} />;
  }

  return <Outlet />;
}
