import request from 'supertest';
import waqiFixture from './fixtures/waqi-response.json';
import app from '../src/app';
import { GeminiService } from '../src/services/geminiService';
import { WAQIService } from '../src/services/waqiService';

const profileId = '123e4567-e89b-12d3-a456-426614174000';

function mockWaqiSearch(found: boolean): void {
  global.fetch = jest.fn().mockImplementation((input: RequestInfo | URL) => {
    if (String(input).includes('/search/')) {
      return Promise.resolve({
        ok: true,
        json: async () => ({
          status: 'ok',
          data: found ? [{ uid: 1234 }] : [],
        }),
      });
    }
    return Promise.resolve({
      ok: true,
      json: async () => waqiFixture,
    });
  }) as jest.Mock;
}

describe('HTTP API', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('returns a healthy response', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  it('returns AQI data for a valid location', async () => {
    mockWaqiSearch(true);

    const response = await request(app).get('/api/aqi/Chennai');

    expect(response.status).toBe(200);
    expect(response.body.data.aqi).toBe(42);
  });

  it('rejects invalid location characters', async () => {
    const response = await request(app).get('/api/aqi/%3Cscript%3E');

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error.message).toBeDefined();
  });

  it('returns 404 when no monitoring station is available', async () => {
    mockWaqiSearch(false);

    const response = await request(app).get('/api/aqi/Nowhereville');

    expect(response.status).toBe(404);
  });

  it('searches locations and sanitizes angle brackets', async () => {
    const response = await request(app)
      .get('/api/locations/search')
      .query({ q: 'Ch<en>nai' });

    expect(response.status).toBe(200);
    expect(
      response.body.data.some(
        (place: { city: string }) => place.city === 'Chennai',
      ),
    ).toBe(true);
  });

  it('rejects an empty search query', async () => {
    const response = await request(app)
      .get('/api/locations/search')
      .query({ q: '' });

    expect(response.status).toBe(400);
  });

  it.each([42, 75, 175])('returns recommendations for AQI %i', async (aqi) => {
    jest.spyOn(WAQIService.prototype, 'getAQI').mockResolvedValue({
      aqi,
      city: 'Chennai',
      station: {
        name: 'Chennai',
        id: '1234',
        coordinates: { lat: 13.0827, lon: 80.2707 },
      },
      dominantPollutant: 'pm25',
      pollutants: { pm25: aqi, pm10: 20, o3: 10, no2: 8, so2: 2, co: 1 },
      timestamp: new Date().toISOString(),
      iaqi: {},
    });
    jest
      .spyOn(GeminiService.prototype, 'generateRecommendations')
      .mockResolvedValue({
        recommendations: [
          {
            category: 'health',
            title: 'Protect your health',
            action:
              'Check local air conditions before extended outdoor activity.',
            justification: 'Reduce exposure when pollution rises.',
            priority: 'medium',
            aqiThreshold: aqi,
            profileTarget: 'general',
            healthImpact: { exposureReduction: 'N/A', equivalentDays: 'N/A' },
          },
        ],
        dominantPollutant: 'pm25',
        overallRiskLevel: 'moderate',
        summary: 'Take precautions based on current conditions.',
      });

    const response = await request(app)
      .get('/api/recommendations')
      .query({ location: 'Chennai', profileId });

    expect(response.status).toBe(200);
    expect(response.body.data.recommendations).toHaveLength(1);
  });

  it('supports listing profiles and validates profile creation', async () => {
    const listing = await request(app).get('/api/profiles');
    expect(listing.status).toBe(200);
    expect(Array.isArray(listing.body.data)).toBe(true);

    const invalid = await request(app).post('/api/profiles').send({ name: '' });
    expect(invalid.status).toBe(400);

    const created = await request(app).post('/api/profiles').send({
      name: 'General adult',
      subProfileType: 'general',
      hasRespiratoryCondition: false,
    });
    expect(created.status).toBe(201);
  });

  it('does not grant CORS access to an unlisted origin', async () => {
    const response = await request(app)
      .get('/health')
      .set('Origin', 'https://not-allowed.example');

    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('returns 429 after the per-IP route limit is exceeded', async () => {
    let response = await request(app)
      .get('/api/locations/search')
      .query({ q: 'Chennai' });
    for (
      let attempt = 0;
      response.status !== 429 && attempt < 40;
      attempt += 1
    ) {
      response = await request(app)
        .get('/api/locations/search')
        .query({ q: 'Chennai' });
    }

    expect(response.status).toBe(429);
  });
});
