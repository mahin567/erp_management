import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Log to console so real errors are still visible during development.
    console.error('AquaFlow crashed while rendering:', error, info);
  }

  handleReset = () => {
    this.setState({ error: null });
  };

  render() {
    const { error } = this.state;

    if (error) {
      return (
        <div style={{ padding: 32, maxWidth: 560, margin: '48px auto', textAlign: 'center' }}>
          <div
            style={{
              fontSize: 40,
              marginBottom: 12,
            }}
          >
            ⚠️
          </div>
          <h2 style={{ marginBottom: 8 }}>Something went wrong on this page</h2>
          <p style={{ color: 'var(--text-secondary, #666)', marginBottom: 20 }}>
            {error.message || 'An unexpected error occurred while rendering this page.'}
          </p>
          <button
            className="btn btn-primary"
            onClick={() => {
              this.handleReset();
              window.location.assign('/');
            }}
          >
            Go back to Dashboard
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}