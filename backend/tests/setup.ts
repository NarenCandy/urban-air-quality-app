// Jest test setup file
import NodeCache from 'node-cache';

// Extend Jest global with test timeout
beforeAll(() => {
  jest.setTimeout(10000);
});

// Mock NodeCache for tests that don't need actual caching
jest.mock('node-cache', () => {
  return jest.fn().mockImplementation(() => ({
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    getStats: jest.fn(),
    flushAll: jest.fn(),
  }));
});

// Global test utilities
export const createMockAQIResponse = () => ({
  aqi: 150,
  city: {
    name: 'Delhi, India',
    geo: [28.6139, 77.209],
  },
  dominentpol: 'pm25',
  iaqi: {
    pm25: { v: 150 },
    pm10: { v: 200 },
    o3: { v: 50 },
    no2: { v: 60 },
    so2: { v: 20 },
    co: { v: 5 },
  },
  time: {
    s: '2024-01-15 10:00:00',
  },
});

export const createMockProfile = (overrides = {}) => ({
  id: '123e4567-e89b-12d3-a456-426614174000',
  name: 'Test User',
  subProfileType: 'general' as const,
  hasRespiratoryCondition: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...overrides,
});

export const createMockCommuterProfile = () => ({
  ...createMockProfile(),
  subProfileType: 'commuter' as const,
  commuteMode: 'two-wheeler' as const,
  commuteHours: {
    morningStart: '07:00',
    morningEnd: '09:00',
    eveningStart: '17:00',
    eveningEnd: '19:00',
  },
});

// Clean up after all tests
afterAll(() => {
  // Any cleanup needed
});
