import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center space-y-6">
        <p className="editorial-kicker">Error 404</p>
        <h1 className="text-6xl font-semibold tracking-[-0.04em]">Not found.</h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          The page <span className="font-mono text-foreground">{location.pathname}</span> does not
          exist or has been moved.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:opacity-85 transition-opacity"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return Home</span>
          </Link>
          <Link
            to="/graphify"
            className="inline-flex items-center px-4 py-2.5 rounded-full border border-border text-sm font-medium hover:bg-secondary transition-colors"
          >
            Graphify
          </Link>
          <Link
            to="/resume"
            className="inline-flex items-center px-4 py-2.5 rounded-full border border-border text-sm font-medium hover:bg-secondary transition-colors"
          >
            Resume
          </Link>
        </div>
      </div>
    </main>
  );
};

export default NotFound;
