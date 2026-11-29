import { OpenAQService } from '../../src/services/openaqService';

describe('OpenAQ fallback service', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('normalizes coordinates, pollutants, timestamps, and a high AQI', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        results: [
          {
            date: { utc: '2026-11-29T09:00:00Z' },
            coordinates: { latitude: 13.08, longitude: 80.27 },
            measurements: [
              { parameter: 'pm25', value: 300, unit: 'µg/m³' },
              { parameter: 'pm10', value: 300, unit: 'µg/m³' },
              { parameter: 'o3', value: 210, unit: 'µg/m³' },
              { parameter: 'no2', value: 181, unit: 'µg/m³' },
              { parameter: 'so2', value: 381, unit: 'µg/m³' },
              { parameter: 'co', value: 11, unit: 'mg/m³' },
            ],
          },
        ],
      }),
    }) as jest.Mock;

    const result = await new OpenAQService('test-key').getAQI({
      lat: 13.08,
      lon: 80.27,
    });

    expect(result).not.toBeNull();
    expect(result?.city).toBe('Unknown Location');
    expect(result?.station.coordinates.lat).toBe(13.08);
    expect(result?.dominantPollutant).toBe('pm25');
    expect(result?.aqi).toBeGreaterThan(200);
  });

  it('returns null for empty, invalid, failed, and throwing provider responses', async () => {
    const service = new OpenAQService();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ results: [] }),
    }) as jest.Mock;
    await expect(service.getAQI({ lat: 0, lon: 0 })).resolves.toBeNull();

    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 503,
      statusText: 'Unavailable',
    }) as jest.Mock;
    await expect(service.getAQI({ lat: 0, lon: 0 })).resolves.toBeNull();

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ unexpected: true }),
    }) as jest.Mock;
    await expect(service.getAQI({ lat: 0, lon: 0 })).resolves.toBeNull();

    global.fetch = jest
      .fn()
      .mockRejectedValue(new Error('network failure')) as jest.Mock;
    await expect(service.getAQI({ lat: 0, lon: 0 })).resolves.toBeNull();
  });
});
