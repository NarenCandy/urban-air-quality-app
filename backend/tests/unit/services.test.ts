import { WAQIService } from '../../src/services/waqiService';
import { GeminiService } from '../../src/services/geminiService';
import { cacheService } from '../../src/services/cacheService';
import { profileController } from '../../src/controllers/profileController';
import type { AQIData, Profile } from '../../src/types';

describe('AQI Service & Transformation (Property 1: Valid Ranges)', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('normalizes WAQI raw response and ensures AQI is bounded properly with valid pollutants', async () => {
    const mockWaqiResponse = {
      status: 'ok',
      data: {
        aqi: 185,
        idx: 1234,
        city: {
          name: 'Connaught Place, New Delhi',
          geo: [28.6328, 77.2197],
        },
        dominentpol: 'pm25',
        iaqi: {
          pm25: { v: 185 },
          pm10: { v: 220 },
          o3: { v: 35 },
          no2: { v: 48 },
          so2: { v: 12 },
          co: { v: 4 },
        },
        time: { s: '2026-11-28 12:00:00' },
      },
    };

    // Mock fetch so no real network call happens
    global.fetch = jest.fn().mockImplementation((input: RequestInfo | URL) =>
      Promise.resolve({
        ok: true,
        json: async () =>
          String(input).includes('/search/')
            ? { status: 'ok', data: [{ uid: 1234 }] }
            : mockWaqiResponse,
      }),
    ) as jest.Mock;

    const waqi = new WAQIService('fake-mock-key');
    const result = await waqi.getAQI('Delhi');

    expect(result).not.toBeNull();
    if (result) {
      expect(result.aqi).toBeGreaterThanOrEqual(0);
      expect(result.aqi).toBeLessThanOrEqual(500);
      expect(result.pollutants.pm25).toBeGreaterThanOrEqual(0);
      expect(result.pollutants.pm10).toBeGreaterThanOrEqual(0);
      expect(result.dominantPollutant).toBe('pm25');
      expect(result.city).toBe('Connaught Place, New Delhi');
    }
  });

  it('handles WAQI API errors gracefully by returning null', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
    }) as any;

    const waqi = new WAQIService('fake-mock-key');
    const result = await waqi.getAQI('Unknown');
    expect(result).toBeNull();
  });
});

describe('Profile Validation Integrity (Property 2)', () => {
  it('creates and validates a standard profile', async () => {
    const req = {
      body: {
        name: 'Grandparent',
        subProfileType: 'senior',
        hasRespiratoryCondition: true,
      },
    } as any;

    let responseData: any = null;
    let statusCode = 200;

    const res = {
      status: (code: number) => {
        statusCode = code;
        return res;
      },
      json: (data: any) => {
        responseData = data;
        return res;
      },
    } as any;

    const next = jest.fn();

    await profileController.createProfile(req, res, next);

    expect(statusCode).toBe(201);
    expect(responseData.success).toBe(true);
    expect(responseData.data.id).toBeDefined();
    expect(responseData.data.subProfileType).toBe('senior');
    expect(responseData.data.hasRespiratoryCondition).toBe(true);
  });

  it('creates and validates commuter profile with commute hours', async () => {
    const req = {
      body: {
        name: 'Daily Commuter',
        subProfileType: 'commuter',
        hasRespiratoryCondition: false,
        commuteMode: 'two-wheeler',
        commuteHours: {
          morningStart: '08:30',
          morningEnd: '09:30',
          eveningStart: '18:00',
          eveningEnd: '19:00',
        },
      },
    } as any;

    let responseData: any = null;
    let statusCode = 200;

    const res = {
      status: (code: number) => {
        statusCode = code;
        return res;
      },
      json: (data: any) => {
        responseData = data;
        return res;
      },
    } as any;

    await profileController.createProfile(req, res, jest.fn());

    expect(statusCode).toBe(201);
    expect(responseData.success).toBe(true);
    expect(responseData.data.subProfileType).toBe('commuter');
    expect(responseData.data.commuteMode).toBe('two-wheeler');
    expect(responseData.data.commuteHours.morningStart).toBe('08:30');
  });
});

describe('Gemini Recommendation Service (Property 3: Schema Compliance)', () => {
  it('constructs prompt correctly and validates structured recommendations', async () => {
    const service = new GeminiService('mock-gemini-key');

    const mockAqi: AQIData = {
      aqi: 220,
      city: 'Delhi',
      station: {
        name: 'Anand Vihar',
        id: '1001',
        coordinates: { lat: 28.65, lon: 77.3 },
      },
      dominantPollutant: 'pm25',
      pollutants: {
        pm25: 220,
        pm10: 310,
        o3: 40,
        no2: 65,
        so2: 15,
        co: 3,
      },
      timestamp: '2026-11-28T12:00:00Z',
      iaqi: {},
    };

    const mockProfile: Profile = {
      id: 'profile-1',
      name: 'Aarav',
      subProfileType: 'child',
      hasRespiratoryCondition: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const prompt = service.buildPrompt(mockAqi, mockProfile);
    expect(prompt).toContain('Aarav');
    expect(prompt).toContain('child');
    expect(prompt).toContain('220');

    // Test Gemini mock execution
    const mockModel = {
      generateContent: jest.fn().mockResolvedValue({
        response: {
          text: () =>
            JSON.stringify({
              recommendations: [
                {
                  category: 'outdoor',
                  title: 'Avoid Morning Outdoor Play',
                  action:
                    'Keep children indoors, especially between 6 AM and 10 AM',
                  justification:
                    'AQI 220 is hazardous for children with respiratory issues',
                  priority: 'high',
                  aqiThreshold: 200,
                  profileTarget: 'child',
                  healthImpact: {
                    exposureReduction: '40%',
                    equivalentDays: 'Avoids heavy particulate intake',
                  },
                },
              ],
              dominantPollutant: 'pm25',
              overallRiskLevel: 'high',
              summary:
                'Air quality is very unhealthy. Vulnerable individuals must stay indoors.',
            }),
        },
      }),
    };

    (service as any).genAI = {
      getGenerativeModel: () => mockModel,
    };

    const response = await service.generateRecommendations(
      mockAqi,
      mockProfile,
    );
    expect(response.recommendations).toHaveLength(1);
    expect(response.recommendations[0].priority).toBe('high');
    expect(response.overallRiskLevel).toBe('high');
    expect(response.dominantPollutant).toBe('pm25');
  });
});
