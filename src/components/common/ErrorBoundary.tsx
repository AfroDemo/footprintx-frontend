/**
 * Error boundary component.
 *
 * Catches JavaScript errors anywhere in its child component tree, logs those
 * errors (without logging sensitive identifiers), and displays a fallback UI
 * instead of crashing the entire application.
 */

import { Component, type ErrorInfo, type ReactNode } from 'react'

interface ErrorBoundaryState {
  hasError: boolean
  errorMessage: string | null
}

interface ErrorBoundaryProps {
  children: ReactNode
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: null,
  }

  static getDerivedStateFromError(
    error: Error,
    _errorInfo: ErrorInfo,
  ): ErrorBoundaryState {
    // Log the error without sensitive identifiers
    console.error(
      'FootprintX error boundary caught an unhandled error:',
      error.message,
    )
    return {
      hasError: true,
      errorMessage: error.message,
    }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('FootprintX error boundary:', error, errorInfo.componentStack)
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          className="panel p-8 text-center border border-danger/25 bg-danger/[0.045]"
        >
          <h2 className="text-sm font-semibold text-rose-200">
            Investigation Error
          </h2>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            onClick={() =>
              this.setState({ hasError: false, errorMessage: null })
            }
            className="mt-4 btn btn-primary btn-sm"
          >
            Try Again
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
