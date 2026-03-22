import { Component, ReactNode, ErrorInfo } from 'react';
import { css } from '@emotion/react';
import { Text, Spacing } from '_tosslib/components';
import { colors } from '_tosslib/constants/colors';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          css={css`
            display: flex; flex-direction: column; align-items: center; justify-content: center;
            min-height: 200px; padding: 40px 24px; text-align: center;
          `}
        >
          <Text typography="t5" fontWeight="bold" color={colors.grey800}>
            오류가 발생했습니다
          </Text>
          <Spacing size={8} />
          <Text typography="t7" color={colors.grey500}>
            {this.state.error?.message ?? '잠시 후 다시 시도해주세요.'}
          </Text>
          <Spacing size={20} />
          <button
            onClick={this.handleReset}
            css={css`
              padding: 10px 20px; border-radius: 10px; border: 1px solid ${colors.grey300};
              background: ${colors.white}; color: ${colors.grey700}; font-size: 14px;
              font-weight: 500; cursor: pointer; &:hover { background: ${colors.grey50}; }
            `}
          >
            다시 시도
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
