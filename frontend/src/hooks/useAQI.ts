import { useCallback } from 'react';
import { useProfileStore } from '../store/profileStore';
import {
  fetchAQI,
  getCurrentLocation,
  clearAQICache,
} from '../services/aqiService';
import { Location } from '../types';

/** Provide selected-location AQI data and its loading and error state. */
export function useAQI() {
  const {
    currentAQI,
    selectedLocation,
    isLoadingAQI,
    aqiError,
    setCurrentAQI,
    setSelectedLocation,
    setLoadingAQI,
    setAQIErrror,
  } = useProfileStore();

  const fetchCurrentAQI = useCallback(
    async (location: string | Location) => {
      setLoadingAQI(true);
      setAQIErrror(null);

      try {
        const data = await fetchAQI(location);
        setCurrentAQI(data);

        // Also set selected location if it was a string
        if (typeof location === 'string') {
          setSelectedLocation({
            id: data.station.id,
            name: data.station.name,
            city: data.city,
            country: 'IN',
            coordinates: data.station.coordinates,
          });
        }

        return data;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to fetch AQI data';
        setAQIErrror(message);
        // Do not throw unhandled promise rejection to caller
        return null;
      } finally {
        setLoadingAQI(false);
      }
    },
    [setCurrentAQI, setSelectedLocation, setLoadingAQI, setAQIErrror],
  );

  const detectCurrentLocation = useCallback(async () => {
    setLoadingAQI(true);
    setAQIErrror(null);

    try {
      const location = await getCurrentLocation();
      if (location) {
        setSelectedLocation(location);
        await fetchCurrentAQI(location);
      } else {
        setAQIErrror('Unable to detect your location. Please search manually.');
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Location detection failed';
      setAQIErrror(message);
    } finally {
      setLoadingAQI(false);
    }
  }, [fetchCurrentAQI, setSelectedLocation, setLoadingAQI, setAQIErrror]);

  const clearCache = useCallback(() => {
    clearAQICache();
    setCurrentAQI(null);
  }, [setCurrentAQI]);

  const clearError = useCallback(() => {
    setAQIErrror(null);
  }, [setAQIErrror]);

  return {
    currentAQI,
    selectedLocation,
    isLoadingAQI,
    aqiError,
    fetchCurrentAQI,
    detectCurrentLocation,
    clearCache,
    clearError,
  };
}
