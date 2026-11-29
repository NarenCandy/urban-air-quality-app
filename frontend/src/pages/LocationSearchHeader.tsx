import { Link } from 'react-router-dom';

/** Render the search page heading and dashboard return link. */
export function LocationSearchHeader() {
  return (
    <header>
      <Link
        to="/"
        className="text-blue-600 hover:text-blue-800 flex items-center gap-2 mb-4"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
        Back to Dashboard
      </Link>
      <h1 className="text-2xl font-bold text-gray-900">Search Location</h1>
      <p className="text-gray-500 mt-1">Find air quality data for your area</p>
    </header>
  );
}
