import { useNavigate } from "react-router-dom";

function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-6">
      <div className="bg-surface border border-line rounded-2xl shadow-sm p-12 text-center max-w-md w-full">
        <p className="font-serif text-7xl font-bold text-brand">404</p>
        <h1 className="text-2xl font-semibold text-ink mt-4">
          Page not found
        </h1>
        <p className="text-muted mt-2">
          The page you’re looking for doesn’t exist or has moved.
        </p>
        <button
          onClick={() => navigate("/")}
          className="mt-8 bg-brand text-on-brand hover:bg-brand-hover px-6 py-3 rounded-xl font-medium transition-colors"
        >
          Back to sign in
        </button>
      </div>
    </div>
  );
}

export default NotFound;
