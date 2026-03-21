import styled from '@emotion/styled';
import { type ReservationStatusTimeTableViewModelParams, useReservationStatusTimeTableViewModel } from './_view-model';
import { Text } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';
import { TimeBlock } from './TimeBlock';

export function ReservationStatusTimeTable(params: ReservationStatusTimeTableViewModelParams) {
  const { timeLabels, timelines } = useReservationStatusTimeTableViewModel(params);
  return (
    <Styled.Container>
      {/* 시간 헤더 */}
      <Styled.TimeHeader>
        <Styled.TimeHeaderEmptyItem />
        <Styled.TimeHeaderContent>
          {timeLabels.map(label => (
            <Styled.TimeHeaderLabel
              left={label.xPos}
              key={label.label}
              typography="t7"
              fontWeight="regular"
              color={colors.grey400}
            >
              {label.label}
            </Styled.TimeHeaderLabel>
          ))}
        </Styled.TimeHeaderContent>
      </Styled.TimeHeader>
      {/* 회의실별 타임라인 */}
      {timelines.map((timeline, index) => (
        <Styled.TimeLineContainer isFirst={index === 0} key={timeline.id}>
          <Styled.TimeLineRoomName>
            <Text typography="t7" fontWeight="medium" color={colors.grey700}>
              {timeline.roomName}
            </Text>
          </Styled.TimeLineRoomName>
          <Styled.TimeLineContent>
            {timeline.timeBlocks.map(timeBlock => (
              <TimeBlock key={timeBlock.id} {...timeBlock} />
            ))}
          </Styled.TimeLineContent>
        </Styled.TimeLineContainer>
      ))}
    </Styled.Container>
  );
}

const Styled = {
  Container: styled.div`
    background: ${colors.grey50};
    border-radius: 14px;
    padding: 16px;
  `,
  TimeHeader: styled.div`
    display: flex;
    align-items: flex-end;
    margin-bottom: 8px;
  `,
  TimeHeaderEmptyItem: styled.div`
    width: 80px;
    flex-shrink: 0;
    padding-right: 8px;
  `,
  TimeHeaderContent: styled.div`
    flex: 1;
    position: relative;
    height: 18px;
  `,
  TimeHeaderLabel: styled(Text)<{ left: number }>`
    position: absolute;
    left: ${props => props.left}%;
    transform: translateX(-50%);
    font-size: 10px;
    letter-spacing: -0.3px;
  `,
  TimeLineContainer: styled.div<{ isFirst: boolean }>`
    display: flex;
    align-items: center;
    height: 32px;
    ${props => (props.isFirst ? '' : 'margin-top: 4px;')};
  `,
  TimeLineRoomName: styled.div`
    width: 80px;
    flex-shrink: 0;
    padding-right: 8px;
  `,
  TimeLineContent: styled.div`
    flex: 1;
    height: 24px;
    background: ${colors.white};
    border-radius: 6px;
    position: relative;
    overflow: visible;
  `,
};
