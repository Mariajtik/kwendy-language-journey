import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { ArrowLeft, Compass } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="app-shell app-shell--form k-paper-grain flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center">
      <div className="w-16 h-16 rounded-k-lg flex items-center justify-center mb-4 border-2 border-k-line bg-k-red-50 text-k-red-700 shadow-[0_3px_0_hsl(var(--k-line))]">
        <Compass className="w-8 h-8" aria-hidden />
      </div>
      <h1 className="k-display text-k-ink mb-2">404</h1>
      <p className="k-body text-k-ink-muted mb-5">Oops! Page not found</p>
      <Link
        to="/"
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-k-md bg-k-red-600 px-5 k-body-sm font-extrabold uppercase tracking-wide text-white shadow-[0_4px_0_hsl(var(--k-red-700))] transition-colors hover:bg-k-red-700 active:translate-y-1 active:shadow-none motion-reduce:active:translate-y-0 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-k-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-k-paper"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden />
        Return to Home
      </Link>
    </div>
  );
};

export default NotFound;
