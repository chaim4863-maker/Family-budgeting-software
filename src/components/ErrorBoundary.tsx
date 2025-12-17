import React, { Component, ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    const isPrinting = document.documentElement.classList.contains('is-printing');
    if (isPrinting) {
      return { hasError: false, error: null };
    }
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    const isPrinting = document.documentElement.classList.contains('is-printing');
    if (!isPrinting) {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }
  }

  componentDidMount() {
    const handleAfterPrint = () => {
      if (this.state.hasError) {
        this.setState({ hasError: false, error: null });
      }
    };
    window.addEventListener('afterprint', handleAfterPrint);
    this.handleAfterPrint = handleAfterPrint;
  }

  componentWillUnmount() {
    if (this.handleAfterPrint) {
      window.removeEventListener('afterprint', this.handleAfterPrint);
    }
  }

  handleAfterPrint?: () => void;

  handleReset = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const isPrinting = document.documentElement.classList.contains('is-printing');

      if (isPrinting) {
        return this.props.children;
      }

      return (
        <div dir="rtl" className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-red-100 rounded-full p-4">
                <AlertCircle className="w-12 h-12 text-red-600" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-3">
              אופס! משהו השתבש
            </h1>
            <p className="text-gray-600 mb-6">
              אירעה שגיאה בלתי צפויה. אנא נסה לרענן את הדף.
            </p>
            {this.state.error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-6 text-right">
                <p className="text-sm text-red-800 font-mono break-words">
                  {this.state.error.message}
                </p>
              </div>
            )}
            <button
              onClick={this.handleReset}
              className="bg-gradient-to-l from-red-600 to-orange-600 text-white font-semibold py-3 px-8 rounded-xl hover:from-red-700 hover:to-orange-700 transition-all shadow-lg"
            >
              רענן את הדף
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
