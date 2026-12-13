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
          className="flex min-h-screen items-center justify-center bg-[#FAF8F5] p-6 text-center"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#EAE4DC] bg-white p-8 shadow-xl">
            <h1 className="font-heading text-xl font-extrabold text-[#2D2338]">
              حدث خلل بسيط وغير متوقع
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#6C5F7A]">
              نعتذر منكِ على هذا التوقف المؤقت. اضغطي على الزر أدناه لإعادة تحميل أورا ومتابعة التصفح بهدوء.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="font-label mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#8B6BB1] px-6 text-sm font-bold text-white transition-colors hover:bg-[#74559A]"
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
