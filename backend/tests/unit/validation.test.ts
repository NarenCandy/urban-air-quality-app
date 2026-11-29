import {
  aqiLocationSchema,
  formatTimeDiff,
  generateCacheKey,
  locationQuerySchema,
  parseLocation,
  recommendationQuerySchema,
  retryWithBackoff,
  sanitizeInput,
  sleep,
  truncate,
  validateAQIThreshold,
  validateLocationName,
} from '../../src/utils/validation';

describe('shared input and helper validation', () => {
  it('validates location names and AQI thresholds', () => {
    expect(validateLocationName(' Chennai ')).toBe('Chennai');
    expect(() => validateLocationName('')).toThrow();
    expect(() => validateLocationName('x'.repeat(81))).toThrow();
    expect(() => validateLocationName('<script>')).toThrow();
    expect(validateAQIThreshold(100)).toBe(100);
    expect(() => validateAQIThreshold(2.5)).toThrow();
    expect(() => validateAQIThreshold(501)).toThrow();
  });

  it('sanitizes strings and validates API query schemas', () => {
    expect(sanitizeInput(' <b>Delhi</b> ')).toBe('bDelhi/b');
    expect(locationQuerySchema.safeParse({ q: '' }).success).toBe(false);
    expect(locationQuerySchema.safeParse({ q: 'Ch<en>nai' }).data?.q).toBe(
      'Chennai',
    );
    expect(
      aqiLocationSchema.safeParse({ location: 'x'.repeat(81) }).success,
    ).toBe(false);
    expect(
      recommendationQuerySchema.safeParse({
        location: 'Chennai',
        profileId: '123e4567-e89b-12d3-a456-426614174000',
      }).success,
    ).toBe(true);
    expect(
      recommendationQuerySchema.safeParse({
        profileId: 'not-a-uuid',
      }).success,
    ).toBe(false);
  });

  it('parses location formats and hashes stable cache keys', () => {
    expect(parseLocation('28.61,77.20').type).toBe('coordinates');
    expect(parseLocation('1234').type).toBe('station');
    expect(parseLocation('Chennai').type).toBe('city');
    expect(() => parseLocation('91,0')).toThrow();
    expect(generateCacheKey('aqi', 'Chennai')).toBe(
      generateCacheKey('aqi', 'Chennai'),
    );
  });

  it('formats time, truncates strings, retries and sleeps', async () => {
    const now = new Date(10_000_000);
    expect(truncate('short', 10)).toBe('short');
    expect(truncate('a long title', 8)).toBe('a lon...');
    expect(await retryWithBackoff(async () => 'ok', 1)).toBe('ok');
    await expect(
      retryWithBackoff(async () => Promise.reject(new Error('failed')), 1),
    ).rejects.toThrow('failed');
    await sleep(0);

    expect(formatTimeDiff(now, new Date(now.getTime() + 500))).toBe('just now');
    expect(formatTimeDiff(now, new Date(now.getTime() + 120_000))).toContain(
      'minute',
    );
    expect(formatTimeDiff(now, new Date(now.getTime() + 3_600_000))).toContain(
      'hour',
    );
    expect(
      formatTimeDiff(now, new Date(now.getTime() + 3 * 86_400_000)),
    ).toContain('day');
  });
});
