import { useMemo } from 'react';
import { AQIIndicatorProps, getAQICategory, AQI_CATEGORIES } from '../../types';

/** Render an AQI value with its category color and optional details. */
export function AQIIndicator({
  aqi,
  showDetails = false,
  size = 'medium',
  className = '',
}: AQIIndicatorProps) {
  const category = useMemo(() => getAQICategory(aqi), [aqi]);
  const categoryInfo = AQI_CATEGORIES[category];

  const ringColors: Record<string, string> = {
    good: '#71e3bd',
    moderate: '#f3cf72',
    sensitive: '#f5a46d',
    unhealthy: '#f37b87',
    'very-unhealthy': '#bc8cf3',
    hazardous: '#e85e83',
  };
  const color = ringColors[category] || '#79e3cf';
  const diameter = size === 'small' ? 68 : size === 'large' ? 148 : 108;
  const stroke = size === 'small' ? 5 : 7;
  const radius = (diameter - stroke * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0.08, Math.min(aqi / 300, 1));
  return (
    <div
      className={`aqi-orb ${className}`}
      style={{ width: diameter, height: diameter }}
      role="img"
      aria-label={`Air Quality Index: ${categoryInfo.label}, AQI: ${aqi}`}
    >
      <svg
        className="aqi-ring"
        width={diameter}
        height={diameter}
        viewBox={`0 0 ${diameter} ${diameter}`}
        aria-hidden="true"
      >
        <circle
          cx={diameter / 2}
          cy={diameter / 2}
          r={radius}
          fill="none"
          stroke="rgba(148,163,184,.12)"
          strokeWidth={stroke}
        />
        <circle
          cx={diameter / 2}
          cy={diameter / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference * progress} ${circumference}`}
          transform={`rotate(-90 ${diameter / 2} ${diameter / 2})`}
          className="aqi-progress"
        />
      </svg>
      <div className="aqi-orb-center">
        <span
          className="aqi-value"
          style={{
            fontSize:
              size === 'small'
                ? '1.3rem'
                : size === 'large'
                  ? '2.5rem'
                  : '1.9rem',
          }}
        >
          {aqi}
        </span>
        <span className="aqi-unit">AQI</span>
      </div>
      {showDetails && (
        <div className="sr-only">
          <p>Category: {categoryInfo.label}</p>
          <p>Health Message: {categoryInfo.healthMessage}</p>
        </div>
      )}
    </div>
  );
}

// Expanded AQI Display with details
interface AQIIndicatorDetailedProps {
  aqi: number;
  pollutants: {
    pm25: number;
    pm10: number;
    o3: number;
    no2: number;
    so2: number;
    co: number;
  };
  dominantPollutant: string;
  timestamp: string;
  city: string;
  stationName: string;
}

/** Render an AQI value alongside expanded pollutant and health details. */
export function AQIIndicatorDetailed({
  aqi,
  pollutants,
  dominantPollutant,
  timestamp,
  city,
  stationName,
}: AQIIndicatorDetailedProps) {
  const category = useMemo(() => getAQICategory(aqi), [aqi]);
  const categoryInfo = AQI_CATEGORIES[category];

  const formatTimestamp = (ts: string) => {
    try {
      return new Date(ts).toLocaleString('en-IN', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return ts;
    }
  };

  const pollutantLabels: Record<string, string> = {
    pm25: 'PM2.5',
    pm10: 'PM10',
    o3: 'O₃',
    no2: 'NO₂',
    so2: 'SO₂',
    co: 'CO',
  };

  return (
    <div
      className="card"
      role="region"
      aria-label="Current Air Quality Details"
    >
      <div className="flex flex-col sm:flex-row gap-6 items-center">
        <AQIIndicator aqi={aqi} size="large" />

        <div className="flex-1 text-center sm:text-left">
          <h2 className="text-2xl font-bold text-gray-900">{city}</h2>
          <p className="text-sm text-gray-500 mb-3">{stationName}</p>

          <div className="flex flex-wrap gap-2 mb-3">
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                category === 'hazardous' ? 'text-white' : 'text-[#08141a]'
              } ${categoryInfo.bgColor}`}
            >
              {categoryInfo.label}
            </span>
            <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
              Dominant:{' '}
              {pollutantLabels[dominantPollutant] ||
                dominantPollutant.toUpperCase()}
            </span>
          </div>

          <p className="text-sm text-gray-500">
            Last updated: {formatTimestamp(timestamp)}
          </p>
        </div>
      </div>

      {/* Pollutant breakdown */}
      <div
        className="mt-6 grid grid-cols-3 sm:grid-cols-6 gap-3"
        role="list"
        aria-label="Pollutant concentrations"
      >
        {Object.entries(pollutants).map(([key, value]) => (
          <div
            key={key}
            className="text-center p-2 bg-gray-50 rounded-lg"
            role="listitem"
          >
            <p className="text-xs text-gray-500 mb-1">{pollutantLabels[key]}</p>
            <p className="text-lg font-semibold text-gray-900">
              {value.toFixed(1)}
              <span className="text-xs text-gray-500 ml-1">µg/m³</span>
            </p>
          </div>
        ))}
      </div>

      {/* Health message */}
      <div
        className={`mt-4 p-3 rounded-lg ${categoryInfo.color.replace('text-', 'bg-').replace('-800', '-50')}`}
        role="status"
      >
        <p className={`text-sm font-medium ${categoryInfo.color}`}>
          {categoryInfo.healthMessage}
        </p>
      </div>
    </div>
  );
}

export default AQIIndicator;
