import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/** Catches render errors so the Tauri shell stays usable (react-conventions §2). */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("olvido UI error", error, info.componentStack);
  }

  render(): ReactNode {
    const { error } = this.state;
    if (error) {
      return (
        <div
          className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[var(--olvido-void)] px-6 text-center font-[family-name:var(--font-ui)] text-[var(--olvido-text)]"
          role="alert"
        >
          <p className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.2em] text-[var(--olvido-danger)]">
            Interface fault
          </p>
          <p className="max-w-md text-sm text-[var(--olvido-muted)]">{error.message}</p>
          <button
            type="button"
            className="mt-2 rounded-full border border-[var(--olvido-border)] px-4 py-2 font-[family-name:var(--font-mono)] text-xs uppercase tracking-widest text-[var(--olvido-cyan)]"
            onClick={() => this.setState({ error: null })}
          >
            Retry
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
