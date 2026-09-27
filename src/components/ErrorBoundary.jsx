import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
    // Optionally log to service like Sentry
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    // Clear corrupted localStorage if needed
    if (confirm('Error occurred. Clear corrupted data and retry?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          padding: '2rem',
          textAlign: 'center',
          background: '#1a1a1a',
          color: '#fff'
        }}>
          <h1 style={{ color: '#f87171', fontSize: '2rem', marginBottom: '1rem' }}>
            Something went wrong 😞
          </h1>
          <p style={{ maxWidth: '500px', marginBottom: '2rem', opacity: 0.8 }}>
            An unexpected error occurred. Your classroom data is safe, but we need to reset the session.
          </p>
          <div style={{ marginBottom: '2rem' }}>
            <button
              onClick={this.handleReset}
              style={{
                background: '#3b82f6',
                color: 'white',
                border: 'none',
                padding: '1rem 2rem',
                borderRadius: '8px',
                fontSize: '1rem',
                cursor: 'pointer',
                marginRight: '1rem'
              }}
            >
              🔄 Reset & Continue
            </button>
            <button
              onClick={() => window.location.href = '/login'}
              style={{
                background: '#6b7280',
                color: 'white',
                border: 'none',
                padding: '1rem 2rem',
                borderRadius: '8px',
                fontSize: '1rem',
                cursor: 'pointer'
              }}
            >
              🚪 Go to Login
            </button>
          </div>
          {this.state.error && (
            <details style={{ opacity: 0.6, fontSize: '0.9rem' }}>
              <summary>Debug info</summary>
              <pre style={{ background: '#111', padding: '1rem', borderRadius: '4px', fontSize: '0.8rem' }}>
                {this.state.error.toString()}
              </pre>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

