/**
 * Catches a crash while drawing part of the page, so the rest of the page keeps working and the
 * person sees a message instead of a blank panel. React only catches these crashes in a class
 * component, which is why this one is not a function.
 */
import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  /** What to show in place of the children after a crash. */
  fallback: ReactNode;
  /** Called once with the error, for example to switch the page to a simpler mode. */
  onError?: (error: Error) => void;
}

interface ErrorBoundaryState {
  hasCrashed: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasCrashed: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasCrashed: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // The console keeps the details for anyone who reports the problem.
    console.error(
      'Narrative Dice crashed while drawing the page:',
      error,
      errorInfo.componentStack,
    );
    this.props.onError?.(error);
  }

  render() {
    return this.state.hasCrashed ? this.props.fallback : this.props.children;
  }
}
