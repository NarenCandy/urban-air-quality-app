import { useEffect, useState } from 'react';
import { ProfileSelectorProps } from '../../types';
import { ProfileBadge } from './ProfileBadge';

/** Let users select, create, edit, or remove household profiles. */
export function ProfileSelector({
  profiles,
  activeProfileId,
  onSelect,
  onCreate,
  onEdit,
  onDelete,
}: ProfileSelectorProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setDeleteConfirmId(null);
      }
    };

    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

  const activeProfile = profiles.find((p) => p.id === activeProfileId);

  const handleDelete = (id: string) => {
    if (deleteConfirmId === id) {
      onDelete(id);
      setDeleteConfirmId(null);
    } else {
      setDeleteConfirmId(id);
    }
  };

  return (
    <div className="relative">
      {/* Active Profile Display */}
      <div className="flex items-center gap-3">
        {profiles.length > 0 && activeProfile ? (
          <ProfileBadge
            profile={activeProfile}
            isActive={true}
            onClick={() => setMenuOpen(!menuOpen)}
          />
        ) : (
          <button
            type="button"
            onClick={onCreate}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            aria-label="Create your first profile"
          >
            <span aria-hidden="true">➕</span>
            <span>Create Profile</span>
          </button>
        )}

        {profiles.length > 0 && (
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-expanded={menuOpen}
            aria-haspopup="true"
            aria-label={menuOpen ? 'Close profile menu' : 'Open profile menu'}
          >
            <svg
              className={`w-5 h-5 text-gray-600 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Dropdown Menu */}
      {menuOpen && profiles.length > 0 && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-10"
            onClick={() => setMenuOpen(false)}
            aria-label="Close profile menu"
          />
          <div
            className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-20 overflow-hidden"
            role="menu"
            aria-label="Profile selection"
          >
            <div className="p-2 border-b border-gray-100">
              <p className="text-xs text-gray-500 px-2">Switch Profile</p>
            </div>

            {profiles.map((profile) => (
              <div
                key={profile.id}
                className="flex items-center justify-between p-2 hover:bg-gray-50"
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelect(profile.id);
                    setMenuOpen(false);
                  }}
                  className="flex-1 text-left"
                  role="menuitem"
                  disabled={profile.id === activeProfileId}
                >
                  <ProfileBadge
                    profile={profile}
                    isActive={profile.id === activeProfileId}
                  />
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      onEdit(profile.id);
                      setMenuOpen(false);
                    }}
                    className="p-1.5 rounded hover:bg-gray-200 text-gray-500 hover:text-gray-700"
                    aria-label={`Edit ${profile.name}`}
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
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                  </button>

                  {deleteConfirmId === profile.id ? (
                    <button
                      type="button"
                      onClick={() => handleDelete(profile.id)}
                      className="p-1.5 rounded bg-red-100 text-red-600 hover:bg-red-200"
                      aria-label={`Confirm delete ${profile.name}`}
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
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(profile.id)}
                      className="p-1.5 rounded hover:bg-gray-200 text-gray-500 hover:text-red-600"
                      aria-label={`Delete ${profile.name}`}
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
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            ))}

            <div className="p-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => {
                  onCreate();
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                role="menuitem"
              >
                <span aria-hidden="true">➕</span>
                <span>Add New Profile</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default ProfileSelector;
