import {
  createProfile,
  isCommuterProfile,
  isValidProfileId,
  profileCreateInputSchema,
  profileUpdateInputSchema,
} from '../../src/types/profile';
import {
  filterByProfileTarget,
  groupByCategory,
  isValidCategory,
  isValidPriority,
  isValidProfileTarget,
  isValidRiskLevel,
  sortByPriority,
  validateGeminiResponse,
} from '../../src/types/recommendation';

describe('profile domain validation', () => {
  it('validates and creates general and commuter profiles', () => {
    const generalInput = {
      name: 'Adult',
      subProfileType: 'general' as const,
      hasRespiratoryCondition: false,
    };
    expect(profileCreateInputSchema.safeParse(generalInput).success).toBe(true);
    expect(
      profileUpdateInputSchema.safeParse({ name: 'Updated' }).success,
    ).toBe(true);
    expect(createProfile(generalInput).subProfileType).toBe('general');

    const commuterInput = {
      name: 'Commuter',
      subProfileType: 'commuter' as const,
      hasRespiratoryCondition: false,
      commuteMode: 'cycling' as const,
      commuteHours: {
        morningStart: '08:00',
        morningEnd: '09:00',
        eveningStart: '17:00',
        eveningEnd: '18:00',
      },
    };
    expect(profileCreateInputSchema.safeParse(commuterInput).success).toBe(
      true,
    );
    const commuter = createProfile(commuterInput);
    expect(isCommuterProfile(commuter)).toBe(true);
    expect(isValidProfileId(commuter.id)).toBe(true);
    expect(isValidProfileId('bad-id')).toBe(false);
    expect(() =>
      createProfile({
        name: 'Incomplete',
        subProfileType: 'commuter',
        hasRespiratoryCondition: false,
      } as Parameters<typeof createProfile>[0]),
    ).toThrow('Commuter profile requires commuteMode and commuteHours');
  });
});

describe('recommendation domain validation', () => {
  const recommendation = {
    category: 'health' as const,
    title: 'Limit outdoor exertion',
    action: 'Reduce strenuous activity outdoors.',
    justification: 'Lower exposure can reduce respiratory irritation.',
    priority: 'high' as const,
    aqiThreshold: 151,
    profileTarget: 'child' as const,
  };
  const response = {
    recommendations: [
      recommendation,
      {
        ...recommendation,
        title: 'General advice',
        priority: 'low' as const,
        profileTarget: 'general' as const,
      },
    ],
    dominantPollutant: 'pm25',
    overallRiskLevel: 'high' as const,
    summary: 'Take precautions.',
  };

  it('validates, sorts, filters, and groups recommendations', () => {
    expect(validateGeminiResponse(response)).toEqual(response);
    expect(() =>
      validateGeminiResponse({ ...response, recommendations: [], summary: '' }),
    ).toThrow();
    expect(isValidCategory('health')).toBe(true);
    expect(isValidCategory('unknown')).toBe(false);
    expect(isValidPriority('high')).toBe(true);
    expect(isValidPriority('urgent')).toBe(false);
    expect(isValidProfileTarget('child')).toBe(true);
    expect(isValidProfileTarget('unknown')).toBe(false);
    expect(isValidRiskLevel('severe')).toBe(true);
    expect(isValidRiskLevel('unknown')).toBe(false);
    expect(sortByPriority(response.recommendations)[0].priority).toBe('high');
    expect(
      filterByProfileTarget(response.recommendations, 'child'),
    ).toHaveLength(2);
    expect(
      groupByCategory(response.recommendations).get('health'),
    ).toHaveLength(2);
  });
});
