import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false });
    window.location.href = '/dashboard';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-brand-bg flex flex-col items-center justify-center p-6 text-center">
          <div className="w-24 h-24 bg-brand-surface rounded-full flex items-center justify-center mb-6 border border-brand-border shadow-sm">
            <svg className="w-10 h-10 text-brand-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
            </svg>
          </div>
          <h1 className="text-3xl font-display font-semibold text-brand-primary mb-4">
            Our navigation system hit a minor storm.
          </h1>
          <p className="text-brand-secondary max-w-md mb-8">
            Don't worry, your data is safe. Let's recalculate the route and get you back to planning your journey.
          </p>
          <button 
            onClick={this.handleReset}
            className="btn-premium px-8 py-3"
          >
            Reset App State
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
