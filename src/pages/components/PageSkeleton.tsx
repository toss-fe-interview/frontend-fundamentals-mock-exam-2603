import { css, keyframes } from '@emotion/react';
import { colors } from '_tosslib/constants/colors';

const shimmer = keyframes`
  0% { background-position: -400px 0; }
  100% { background-position: 400px 0; }
`;

const skeletonStyle = css`
  background: linear-gradient(90deg, ${colors.grey100} 25%, ${colors.grey50} 50%, ${colors.grey100} 75%);
  background-size: 800px 100%;
  animation: ${shimmer} 1.4s infinite linear;
  border-radius: 8px;
`;

export function PageSkeleton() {
  return (
    <div css={css`padding: 24px; display: flex; flex-direction: column; gap: 16px;`}>
      <div css={[skeletonStyle, css`height: 28px; width: 40%;`]} />
      <div css={[skeletonStyle, css`height: 48px; width: 100%;`]} />
      <div css={css`height: 16px;`} />
      <div css={[skeletonStyle, css`height: 20px; width: 30%;`]} />
      <div css={[skeletonStyle, css`height: 180px; width: 100%; border-radius: 14px;`]} />
      <div css={css`height: 16px;`} />
      <div css={[skeletonStyle, css`height: 20px; width: 25%;`]} />
      <div css={[skeletonStyle, css`height: 80px; width: 100%; border-radius: 14px;`]} />
      <div css={[skeletonStyle, css`height: 80px; width: 100%; border-radius: 14px;`]} />
    </div>
  );
}
