/**
 * ErrorBoundary: catches render errors anywhere below it and shows a friendly fallback
 * (styled like the Figma error message) instead of a blank page. Offers a reload and a way
 * back to Metrics.
 */
import { Component } from 'react';
import Banner from '../Banner/Banner';
import './ErrorBoundary.css';

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // A real app would report this to an error tracker.
    if (import.meta.env.DEV) console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="error-fallback" role="alert">
        <h1>Something went wrong</h1>
        <Banner tone="error">This page hit an unexpected error. Your data is safe.</Banner>
        <p>
          Reloading usually fixes it. If it keeps happening, reset the demo from the timeline panel.
        </p>
        <div className="error-fallback__actions">
          <button
            type="button"
            className="button button--primary button--large"
            onClick={() => window.location.reload()}
          >
            Reload page
          </button>
          <a className="button button--text button--large" href="/metrics">
            Go to Metrics
          </a>
        </div>
      </div>
    );
  }
}
