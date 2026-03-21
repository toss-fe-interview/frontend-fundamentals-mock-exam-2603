import { useNavigateMessageRead } from '@/hooks';
import { MessageBox } from 'components/MessageBox';

// TODO: 내부에서 hook을 쓰고 있어서 /components 하위로 못 넣음
export function ToastMessage() {
  const { message } = useNavigateMessageRead();

  if (!message) return null;
  return <MessageBox type={message.type}>{message.text}</MessageBox>;
}
