import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  failed: boolean;
}

// A Windows-style stop screen instead of a blank page when something breaks.
class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Desktop error:', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div
        role="alert"
        style={{
          position: 'fixed', inset: 0, background: '#0000aa', color: '#fff',
          fontFamily: '"Courier New", monospace', fontSize: 16, lineHeight: 1.6,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          padding: 24, textAlign: 'center',
        }}
      >
        <p style={{ background: '#aaa', color: '#0000aa', padding: '0 8px', marginBottom: 24 }}>Windows</p>
        <p>A fatal exception has occurred. The current application will be terminated.</p>
        <p style={{ marginTop: 24 }}>
          <button
            onClick={() => window.location.reload()}
            style={{ font: 'inherit', background: '#aaa', color: '#0000aa', border: 0, padding: '2px 12px', cursor: 'pointer' }}
          >
            Press here to restart
          </button>
        </p>
      </div>
    );
  }
}

export default ErrorBoundary;
