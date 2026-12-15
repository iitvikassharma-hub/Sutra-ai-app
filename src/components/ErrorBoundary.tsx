import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected interruption occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('SutraAI boundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#06060C] text-[#F4F1EA] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#0E0E1A] border border-white/10 rounded-xl p-8 space-y-4">
            <div className="text-xs text-[#D4AF37]">Session Recovery</div>
            <h2 className="text-2xl font-display text-[#F4F1EA]">
              Something interrupted your reading
            </h2>
            <p className="text-sm text-[#B8B4C4] leading-relaxed">
              Your local inputs remain intact. Reload the workspace to continue exploring your patterns.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-medium rounded-lg bg-[#D4AF37] text-[#06060C] hover:bg-[#E5C158] transition-colors"
            >
              Reload Workspace
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
