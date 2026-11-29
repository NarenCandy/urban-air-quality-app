/** Explain the schedule status colors using text labels. */
export function DailyPlanLegend() {
  return (
    <div className="flex flex-wrap gap-4 text-sm">
      <div className="flex items-center gap-2">
        <span
          className="w-3 h-3 rounded-full bg-green-500"
          aria-hidden="true"
        ></span>
        <span className="text-gray-600">Safe for outdoor activity</span>
      </div>
      <div className="flex items-center gap-2">
        <span
          className="w-3 h-3 rounded-full bg-yellow-500"
          aria-hidden="true"
        ></span>
        <span className="text-gray-600">Caution advised</span>
      </div>
      <div className="flex items-center gap-2">
        <span
          className="w-3 h-3 rounded-full bg-red-500"
          aria-hidden="true"
        ></span>
        <span className="text-gray-600">Avoid outdoor exposure</span>
      </div>
    </div>
  );
}
