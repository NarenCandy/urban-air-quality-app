import { ProfileSelector } from '../profile/ProfileSelector';
import type { Location, Profile } from '../../types';

interface DashboardHeaderProps {
  selectedLocation: Location | null;
  profiles: Profile[];
  activeProfileId: string | null;
  onSelectProfile: (id: string) => void;
  onCreateProfile: () => void;
  onEditProfile: (id: string) => void;
  onDeleteProfile: (id: string) => void;
}

/** Render the dashboard title and household profile selector. */
export function DashboardHeader({
  selectedLocation,
  profiles,
  activeProfileId,
  onSelectProfile,
  onCreateProfile,
  onEditProfile,
  onDeleteProfile,
}: DashboardHeaderProps) {
  return (
    <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Air Quality Dashboard
        </h1>
        <p className="text-gray-500 mt-1">
          {selectedLocation?.name ||
            'Select a location to see air quality data'}
        </p>
      </div>
      <ProfileSelector
        profiles={profiles}
        activeProfileId={activeProfileId}
        onSelect={onSelectProfile}
        onCreate={() => {
          onCreateProfile();
        }}
        onEdit={(id) => {
          onEditProfile(id);
        }}
        onDelete={onDeleteProfile}
      />
    </header>
  );
}
