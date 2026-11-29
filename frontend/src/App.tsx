import { lazy, Suspense } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { useProfileStore } from './store/profileStore';

const Dashboard = lazy(() =>
  import('./pages/Dashboard').then((module) => ({ default: module.Dashboard })),
);
const LocationSearch = lazy(() =>
  import('./pages/LocationSearch').then((module) => ({
    default: module.LocationSearch,
  })),
);
const ProfileManagement = lazy(() =>
  import('./pages/ProfileManagement').then((module) => ({
    default: module.ProfileManagement,
  })),
);
const DailyPlan = lazy(() =>
  import('./pages/DailyPlan').then((module) => ({ default: module.DailyPlan })),
);

const navItems = [
  { path: '/', label: 'Overview', icon: '◈' },
  { path: '/search', label: 'Explore', icon: '⌕' },
  { path: '/daily-plan', label: 'Daily outlook', icon: '◷' },
  { path: '/profiles', label: 'Profiles', icon: '◎' },
];

function Navigation() {
  const pathname = useLocation().pathname;
  const { getActiveProfile } = useProfileStore();
  const activeProfile = getActiveProfile();

  return (
    <nav
      className="sticky top-0 z-30"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo/Brand */}
          <Link
            to="/"
            className="flex items-center gap-2 text-lg font-bold text-gray-900"
            aria-label="Urban Air Quality Assistant - Home"
          >
            <span className="brand-mark" aria-hidden="true">
              ✳
            </span>
            <span>
              Atmos<span style={{ color: '#79e3cf' }}>IQ</span>
              <span className="hidden sm:inline text-xs ml-2 font-normal text-gray-500">
                AIR INTELLIGENCE
              </span>
            </span>
          </Link>

          {/* Active Profile Indicator */}
          {activeProfile && (
            <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-blue-50 rounded-full">
              <span className="text-sm">
                {activeProfile.subProfileType === 'child' && '👶'}
                {activeProfile.subProfileType === 'senior' && '👴'}
                {activeProfile.subProfileType === 'commuter' && '🚗'}
                {activeProfile.subProfileType === 'general' && '👤'}
              </span>
              <span className="text-sm font-medium text-blue-900">
                {activeProfile.name}
              </span>
            </div>
          )}

          {/* Mobile Navigation */}
          <div className="flex sm:hidden" aria-label="Navigation">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`p-2 rounded-lg text-sm font-medium transition-colors ${
                  pathname === item.path
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
                aria-current={pathname === item.path ? 'page' : undefined}
                aria-label={item.label}
              >
                <span className="text-lg" aria-hidden="true">
                  {item.icon}
                </span>
              </Link>
            ))}
          </div>

          {/* Desktop Navigation */}
          <div
            className="hidden sm:flex items-center gap-1"
            aria-label="Navigation"
          >
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  pathname === item.path
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
                aria-current={pathname === item.path ? 'page' : undefined}
              >
                <span className="mr-1.5" aria-hidden="true">
                  {item.icon}
                </span>
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}

function AppContent() {
  return (
    <div className="min-h-screen">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navigation />

      <main
        id="main-content"
        className="max-w-6xl mx-auto px-4 py-6"
        tabIndex={-1}
      >
        <ErrorBoundary>
          <Suspense
            fallback={
              <div className="card animate-pulse" role="status">
                Loading page…
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/search" element={<LocationSearch />} />
              <Route path="/profiles" element={<ProfileManagement />} />
              <Route path="/daily-plan" element={<DailyPlan />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>

      {/* Footer */}
      <footer className="mt-auto">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-gray-500">
            <p>
              Air Quality Data provided by{' '}
              <a
                href="https://aqicn.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800"
              >
                WAQI
              </a>
            </p>
            <p>
              AI Recommendations powered by{' '}
              <a
                href="https://gemini.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800"
              >
                Google Gemini
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
