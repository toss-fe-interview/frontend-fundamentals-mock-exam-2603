import { css } from '@emotion/react';
import { Button, ListRow } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';

const EQUIPMENT_LABELS: Record<string, string> = {
  tv: 'TV',
  whiteboard: '화이트보드',
  video: '화상장비',
  speaker: '스피커',
};

interface ReservationCardProps {
  roomName: string;
  date: string;
  time: string;
  attendees: number;
  equipment: string[];
  onCancel: () => void;
}

export function ReservationCard({ roomName, date, time, attendees, equipment, onCancel }: ReservationCardProps) {
  return (
    <div
      css={css`
        padding: 14px 16px;
        border-radius: 14px;
        background: ${colors.grey50};
        border: 1px solid ${colors.grey200};
      `}
    >
      <ListRow
        contents={
          <ListRow.Text2Rows
            top={roomName}
            topProps={{ typography: 't6', fontWeight: 'bold', color: colors.grey900 }}
            bottom={`${date} ${time} · ${attendees}명 · ${
              equipment.map(e => EQUIPMENT_LABELS[e]).join(', ') || '장비 없음'
            }`}
            bottomProps={{ typography: 't7', color: colors.grey600 }}
          />
        }
        right={
          <Button
            type="danger"
            style="weak"
            size="small"
            onClick={e => {
              e.stopPropagation();
              if (window.confirm('정말 취소하시겠습니까?')) {
                onCancel();
              }
            }}
          >
            취소
          </Button>
        }
      />
    </div>
  );
}
