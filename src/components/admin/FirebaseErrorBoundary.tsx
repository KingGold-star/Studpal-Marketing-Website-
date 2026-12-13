import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { formatFirebaseError } from '../../firebase/errorHandling';

interface State {
  hasError: boolean;
  message: string;
}

export class FirebaseErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: unknown): State {
    return {
      hasError: true,
      message: formatFirebaseError(error, 'An unexpected error occurred in the admin workspace.'),
    };
  }

  componentDidCatch(error: unknown): void {
    console.error('[FirebaseErrorBoundary]', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center p-6 bg-[#F5F8FF]/50">
          <div className="max-w-md w-full rounded-2xl bg-[#FFFFFF] border border-[#E8ECF4] p-7 text-center space-y-4 studpal-soft-shadow">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="font-display text-xl font-bold text-[#0B0B0F]">
              Something went wrong
            </h2>
            <p className="text-sm text-[#525866] leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2D62FF] text-white text-sm font-semibold hover:bg-[#1E50E8] studpal-btn-hover studpal-btn-hover-primary cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
