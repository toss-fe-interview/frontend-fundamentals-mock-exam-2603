import { Component } from 'react';
import { css } from '@emotion/react';
import { Text, Button, Spacing } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';

interface Props {
  children: React.ReactNode;
  onReset?: () => void;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  handleReset = () => {
    this.setState({ error: null });
    this.props.onReset?.();
  };

  render() {
    if (this.state.error) {
      return (
        <div css={css`display: flex; flex-direction: column; align-items: center; justify-content: center; height: 400px; padding: 0 24px;`}>
          <Text typography="t5" fontWeight="bold" color={colors.grey900}>
            문제가 발생했습니다
          </Text>
          <Spacing size={8} />
          <Text typography="t7" color={colors.grey500}>
            {this.state.error.message ?? '알 수 없는 오류가 발생했습니다.'}
          </Text>
          <Spacing size={24} />
          <Button size="small" onClick={this.handleReset}>
            홈으로 돌아가기
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
