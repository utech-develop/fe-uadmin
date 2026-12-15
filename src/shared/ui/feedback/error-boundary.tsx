"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = {
  /** Rendered instead of `children` after an error. */
  fallback: (args: { error: Error; reset: () => void }) => ReactNode;
  onError?: (error: Error, info: ErrorInfo) => void;
  children: ReactNode;
};

type State = { error: Error | null };

/**
 * Catches render errors in one widget so the rest of the page keeps working.
 * Route-level errors are handled by `error.tsx` files.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onError?.(error, info);
  }

  reset = () => this.setState({ error: null });

  render() {
    if (this.state.error) return this.props.fallback({ error: this.state.error, reset: this.reset });
    return this.props.children;
  }
}
