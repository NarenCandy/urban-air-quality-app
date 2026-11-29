interface DashboardErrorNoticeProps {
  aqiError: string | null;
  recommendationsError: string | null;
  hasRecommendations: boolean;
  onRefresh: () => void;
  onDismiss: () => void;
}

/** Show data loading failures with retry and dismiss actions. */
export function DashboardErrorNotice({
  aqiError,
  recommendationsError,
  hasRecommendations,
  onRefresh,
  onDismiss,
}: DashboardErrorNoticeProps) {
  return (
    <>
      {(aqiError || (hasRecommendations && recommendationsError)) && (
        <div
          className="p-4 bg-red-50 border border-red-200 rounded-lg"
          role="alert"
          aria-live="polite"
        >
          <div className="flex items-start gap-3">
            <svg
              className="w-5 h-5 text-red-600 mt-0.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <div className="flex-1">
              <p className="font-medium text-red-800">Unable to load data</p>
              <p className="text-sm text-red-700 mt-1">
                {aqiError || recommendationsError}
              </p>
              <div className="flex gap-2 mt-3">
                <button
                  type="button"
                  onClick={onRefresh}
                  className="px-3 py-1.5 text-sm bg-red-100 text-red-800 rounded hover:bg-red-200"
                >
                  Try Again
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDismiss();
                  }}
                  className="px-3 py-1.5 text-sm text-red-700 hover:text-red-800"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
