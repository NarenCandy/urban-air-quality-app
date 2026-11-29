interface ScheduleSlot {
  hour: number;
  timeLabel: string;
  status: 'good' | 'caution' | 'avoid';
  activity: string;
  recommendation: string;
}
interface DailyPlanScheduleProps {
  schedule: ScheduleSlot[];
}
const statusColors = {
  good: {
    bg: 'bg-green-100',
    border: 'border-green-500',
    text: 'text-green-800',
    dot: 'bg-green-500',
  },
  caution: {
    bg: 'bg-yellow-100',
    border: 'border-yellow-500',
    text: 'text-yellow-800',
    dot: 'bg-yellow-500',
  },
  avoid: {
    bg: 'bg-red-100',
    border: 'border-red-500',
    text: 'text-red-800',
    dot: 'bg-red-500',
  },
};
/** Render the generated hourly activity schedule. */
export function DailyPlanSchedule({ schedule }: DailyPlanScheduleProps) {
  return (
    <>
      {schedule.length > 0 && (
        <div className="card overflow-hidden">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Today's Schedule
          </h2>

          <div
            className="space-y-2"
            role="list"
            aria-label="Hourly activity schedule"
          >
            {schedule.map((slot) => {
              const colors = statusColors[slot.status];

              return (
                <div
                  key={slot.hour}
                  className={`flex items-center gap-4 p-3 rounded-lg ${colors.bg} border-l-4 ${colors.border}`}
                  role="listitem"
                >
                  <div className="w-16 text-sm font-medium text-gray-600">
                    {slot.timeLabel}
                  </div>

                  <div className="flex-1">
                    <p className={`font-medium ${colors.text}`}>
                      {slot.activity}
                    </p>
                    <p className="text-sm text-gray-600">
                      {slot.recommendation}
                    </p>
                  </div>

                  <div
                    className={`w-3 h-3 rounded-full ${colors.dot}`}
                    aria-label={`Status: ${slot.status}`}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
