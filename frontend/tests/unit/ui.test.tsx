import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AQIIndicatorDetailed } from '../../src/components/common/AQIIndicator';
import { ErrorBoundary } from '../../src/components/common/ErrorBoundary';
import { LocationSearch } from '../../src/pages/LocationSearch';

const { searchLocationsMock } = vi.hoisted(() => ({
  searchLocationsMock: vi.fn(),
}));

vi.mock('../../src/services/aqiService', () => ({
  searchLocations: searchLocationsMock,
  getCurrentLocation: vi.fn(),
}));

const pollutants = { pm25: 12, pm10: 20, o3: 10, no2: 8, so2: 2, co: 1 };

describe('AQI indicator', () => {
  it.each([
    [25, 'Good'],
    [75, 'Moderate'],
    [125, 'Unhealthy for Sensitive Groups'],
    [175, 'Unhealthy'],
    [250, 'Very Unhealthy'],
    [350, 'Hazardous'],
  ])('renders the %s AQI band with a text label', (aqi, label) => {
    render(
      <AQIIndicatorDetailed
        aqi={aqi}
        pollutants={pollutants}
        dominantPollutant="pm25"
        timestamp="2026-11-29T09:00:00.000Z"
        city="Chennai"
        stationName="Chennai Central"
      />,
    );

    expect(screen.getByText(label)).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: 'Current Air Quality Details' }),
    ).toBeInTheDocument();
  });
});

describe('location search', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('shows an empty-query state and exposes a labeled search field', () => {
    render(
      <MemoryRouter>
        <LocationSearch />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('textbox', { name: 'Search for a location' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Popular Indian Cities' }),
    ).toBeInTheDocument();
    expect(searchLocationsMock).not.toHaveBeenCalled();
  });

  it('debounces location search by 300ms and renders results accessibly', async () => {
    vi.useFakeTimers();
    searchLocationsMock.mockResolvedValue([
      {
        id: 'chennai-tamil-nadu',
        name: 'Chennai, Tamil Nadu',
        city: 'Chennai',
        country: 'IN',
        coordinates: { lat: 13.0827, lon: 80.2707 },
      },
    ]);

    render(
      <MemoryRouter>
        <LocationSearch />
      </MemoryRouter>,
    );

    fireEvent.change(
      screen.getByRole('textbox', { name: 'Search for a location' }),
      {
        target: { value: 'Chennai' },
      },
    );

    await act(async () => {
      vi.advanceTimersByTime(299);
    });
    expect(searchLocationsMock).not.toHaveBeenCalled();

    await act(async () => {
      vi.advanceTimersByTime(1);
      await Promise.resolve();
    });

    expect(searchLocationsMock).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(
      screen.getByRole('option', { name: /Chennai, Tamil Nadu/ }),
    ).toBeInTheDocument();
  });
});

describe('error boundary', () => {
  it('shows a recoverable fallback after a render failure', () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    function BrokenView() {
      throw new Error('test render failure');
    }

    render(
      <ErrorBoundary>
        <BrokenView />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'This page is unavailable',
    );
    expect(
      screen.getByRole('button', { name: 'Reload page' }),
    ).toBeInTheDocument();
    consoleError.mockRestore();
  });
});
