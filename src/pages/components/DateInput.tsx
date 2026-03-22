import { formatDate } from 'pages/constants';
import { inputStyle } from './styles';

interface DateInputProps {
  value: string;
  onChange: (value: string) => void;
}

const today = formatDate(new Date());

export function DateInput({ value, onChange }: DateInputProps) {
  return (
    <input
      type="date"
      value={value}
      min={today}
      onChange={e => onChange(e.target.value)}
      aria-label="날짜"
      css={inputStyle}
    />
  );
}
