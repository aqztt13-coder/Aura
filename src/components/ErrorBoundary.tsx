import React from 'react';
import { RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Intentionally silent in production to prevent information leakage
  }

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="flex min-h-screen items-center justify-center bg-[#FAF6F2] p-6 text-center"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E9DFD6] bg-[#FFFDFB] p-8 shadow-xl">
            <p className="font-editorial text-sm font-semibold tracking-[0.22em] text-[#C6A472]">
              AURA
            </p>
            <h1 className="font-heading mt-2 text-xl font-extrabold text-[#26171C]">
              حدث خلل بسيط وغير متوقع
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#6F5B61]">
              نعتذر منكِ على هذا التوقف المؤقت. اضغطي على الزر أدناه لإعادة تحميل أورا ومتابعة التصفح بهدوء.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="font-label mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#5B1B2E] px-6 text-sm font-bold text-white transition-colors hover:bg-[#431220]"
            >
              <RefreshCw className="h-4 w-4" />
              <span>إعادة تحميل أورا</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
