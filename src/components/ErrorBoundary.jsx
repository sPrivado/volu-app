import { Component } from "react";
import { captureException } from "../lib/sentry";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    captureException(error, { componentStack: info?.componentStack });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh flex flex-col items-center justify-center bg-volu-paper text-volu-ink px-6 text-center">
          <p className="font-display text-2xl font-semibold mb-2">
            Algo salió mal
          </p>
          <p className="text-sm text-volu-muted mb-6 max-w-sm">
            El error quedó registrado. Recarga la página o vuelve al inicio.
          </p>
          <a
            href="/"
            className="px-4 py-2 rounded-xl bg-volu-emerald text-white text-sm font-semibold"
          >
            Ir al inicio
          </a>
        </div>
      );
    }

    return this.props.children;
  }
}
