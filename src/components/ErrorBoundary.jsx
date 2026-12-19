import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full flex items-center justify-center p-6 bg-[#09090b] text-white">
          <div className="max-w-md w-full rounded-2xl bg-[#18120f] border border-orange-500/30 p-6 text-center space-y-4 shadow-2xl">
            <img src="/logo.png" alt="Resumova" className="w-10 h-10 mx-auto object-contain" />
            <h1 className="font-display font-bold text-lg">Something went wrong</h1>
            <p className="text-xs text-neutral-400 break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
