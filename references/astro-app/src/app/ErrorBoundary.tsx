import { Component, type ReactNode } from 'react';

/** Shows a message instead of a blank page when loading fails or a component crashes. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert">
        <h1 className="text-3xl font-bold">Something went wrong</h1>
        <button type="button" className="btn btn-primary mt-6" onClick={() => location.reload()}>Try again</button>
      </div>
    );
  }
}
