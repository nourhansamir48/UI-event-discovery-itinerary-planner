import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-sm font-semibold">404</p>
      <h1 className="mt-2 text-3xl font-bold">Page not found</h1>
      <p className="mt-3">
        The page you’re looking for doesn’t exist or was moved.
      </p>
      <Link to="/" className="btn primary mt-6 inline-block">
        Back to home
      </Link>
    </div>
  );
}