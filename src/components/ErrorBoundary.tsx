"use client";

/**
 * Client-side error boundary wrapping the site shell. Catches render errors in
 * client components and shows a recovery screen instead of a blank page.
 */
import React from "react";

interface ErrorBoundaryState {
  error?: Error;
  componentStack?: string | null;
}

const ERROR_ICON_PATH =
  "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z";

export default class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = {};

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    this.setState({ componentStack: errorInfo.componentStack });
  }

  /** Clears the error so the children render again. */
  resetError = () => {
    this.setState({ error: undefined, componentStack: undefined });
  };

  render() {
    const { error, componentStack } = this.state;
    if (!error) return this.props.children;

    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6 text-center">
          <div className="mb-4 mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={ERROR_ICON_PATH} />
            </svg>
          </div>

          <h2 className="text-xl font-semibold text-gray-900 mb-2">Something went wrong</h2>

          <p className="text-gray-600 mb-4">
            We&apos;re sorry, but something unexpected happened. Please try refreshing the page.
          </p>

          <div className="space-y-2">
            <button
              onClick={this.resetError}
              className="w-full bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors duration-200"
            >
              Try Again
            </button>
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors duration-200"
            >
              Refresh Page
            </button>
          </div>

          {process.env.NODE_ENV === "development" && (
            <details className="mt-4 text-left">
              <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700">
                Error Details (Development)
              </summary>
              <pre className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded overflow-auto">
                {error.toString()}
                {componentStack}
              </pre>
            </details>
          )}
        </div>
      </div>
    );
  }
}
