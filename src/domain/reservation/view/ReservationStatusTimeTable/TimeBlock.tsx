import styled from '@emotion/styled';
import { colors } from '_tosslib/constants/colors';
import { Tooltip } from '@/components';
import { TimeBlockProps } from './_view-model';

export function TimeBlock({ left, width, isActive, tooltipContent, handleClick, label }: TimeBlockProps) {
  return (
    <Styled.TimeBlock left={left} width={width}>
      <Styled.TimeBlockContent role="button" aria-label={label} isActive={isActive} onClick={handleClick} />
      {isActive && <Tooltip>{tooltipContent}</Tooltip>}
    </Styled.TimeBlock>
  );
}

const Styled = {
  TimeBlock: styled.div<{ left: number; width: number }>`
    position: absolute;
    left: ${props => props.left}%;
    width: ${props => props.width}%;
    height: 100%;
  `,
  TimeBlockContent: styled.div<{ isActive: boolean }>`
    cursor: pointer;
    outline: none;
    border: none;
    width: 100%;
    height: 100%;
    background: ${colors.blue400};
    border-radius: 4px;
    opacity: ${props => (props.isActive ? 1 : 0.75)};
    transition: opacity 0.15s;
    &:hover {
      opacity: 1;
    }
  `,
};
