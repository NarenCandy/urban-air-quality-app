import { ProfileBadgeProps } from '../../types';

const profileIcons: Record<string, string> = {
  child: '👶',
  senior: '👴',
  commuter: '🚗',
  general: '👤',
};

const profileLabels: Record<string, string> = {
  child: 'Child',
  senior: 'Senior',
  commuter: 'Commuter',
  general: 'Adult',
};

/** Display a profile identity and its active state. */
export function ProfileBadge({
  profile,
  isActive = false,
  onClick,
}: ProfileBadgeProps) {
  const icon = profileIcons[profile.subProfileType] || '👤';
  const label = profileLabels[profile.subProfileType] || 'Profile';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 ${
        isActive
          ? 'bg-blue-100 border-2 border-blue-500 shadow-sm'
          : 'bg-white border-2 border-transparent hover:bg-gray-50 shadow-sm'
      }`}
      aria-pressed={isActive}
      aria-label={`${profile.name}, ${label}${profile.hasRespiratoryCondition ? ', has respiratory condition' : ''}`}
    >
      <span className="text-xl" aria-hidden="true">
        {icon}
      </span>
      <div className="text-left">
        <p
          className={`font-medium ${isActive ? 'text-blue-900' : 'text-gray-900'}`}
        >
          {profile.name}
        </p>
        <p className="text-xs text-gray-500">{label}</p>
      </div>
      {profile.hasRespiratoryCondition && (
        <span
          className="ml-1 px-2 py-0.5 text-xs rounded-full bg-red-100 text-red-800 font-medium"
          aria-label="Has respiratory condition"
        >
          Respiratory
        </span>
      )}
    </button>
  );
}

export default ProfileBadge;
