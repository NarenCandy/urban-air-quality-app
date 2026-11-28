import { describe, it, expect } from 'vitest';
import { getAQICategory, AQI_CATEGORIES } from '../../src/types';

describe('AQI Category Helper', () => {
  it('correctly maps AQI values to categories', () => {
    expect(getAQICategory(25)).toBe('good');
    expect(getAQICategory(75)).toBe('moderate');
    expect(getAQICategory(125)).toBe('sensitive');
    expect(getAQICategory(175)).toBe('unhealthy');
    expect(getAQICategory(250)).toBe('veryUnhealthy');
    expect(getAQICategory(350)).toBe('hazardous');
  });

  it('provides category colors and labels', () => {
    const good = AQI_CATEGORIES['good'];
    expect(good.label).toBe('Good');
    expect(good.range).toBe('0-50');

    const hazardous = AQI_CATEGORIES['hazardous'];
    expect(hazardous.label).toBe('Hazardous');
  });
});
