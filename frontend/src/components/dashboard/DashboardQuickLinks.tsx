import { Link } from 'react-router-dom';

/** Render links to the daily plan and profile management pages. */
export function DashboardQuickLinks() {
  return (
    <nav
      aria-label="Quick links"
      className="flex flex-wrap gap-3 pt-4 border-t border-gray-200"
    >
      <Link
        to="/daily-plan"
        className="btn btn-secondary flex items-center gap-2"
      >
        <span aria-hidden="true">📅</span>
        Daily Plan
      </Link>
      <Link
        to="/profiles"
        className="btn btn-secondary flex items-center gap-2"
      >
        <span aria-hidden="true">👥</span>
        Manage Profiles
      </Link>
    </nav>
  );
}
