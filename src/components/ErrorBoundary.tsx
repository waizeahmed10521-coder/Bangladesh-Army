import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    let parsedMessage = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(parsedMessage);
      if (parsed && typeof parsed.error === 'string') {
        parsedMessage = `Secure data access error (${parsed.operationType}): ${parsed.error}`;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, message: parsedMessage };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F9F7] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#DCE2DD] p-8">
            <h1 className="font-display text-2xl font-bold text-[#14201A] mb-3">
              Unable to Display This Section
            </h1>
            <p className="text-sm text-[#526058] leading-relaxed mb-6">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#0B4F35] text-white text-sm font-medium hover:bg-[#083D29] transition-colors"
            >
              Reload Portal
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
