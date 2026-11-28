# Requirements Document

## Urban Air Quality Assistant

## Introduction

The Urban Air Quality Assistant is a Generative-AI-powered web application designed to help Indian families and communities navigate severe winter smog and urban air pollution. The application provides personalized recommendations for low-emission daily routines, indoor air quality improvements, and sustainable alternatives, tailored to the user's location and household profile. Every recommendation is justified with real-time air quality data and explained in context of the user's specific situation.

The primary persona is the "Household Guardian" - an adult in an Indian metro making daily air-quality decisions for their household, which includes a young child, an elderly parent, and their own commute. Personalization occurs through sub-profiles that change the tone and content of recommendations based on the specific household member being considered.

## Glossary

- **AQI (Air Quality Index)**: A numerical scale for reporting air quality, where higher values indicate worse air quality. Scale ranges from 0-500+, with categories: Good (0-50), Moderate (51-100), Unhealthy for Sensitive Groups (101-150), Unhealthy (151-200), Very Unhealthy (201-300), Hazardous (301-500+).

- **WAQI (World Air Quality Index)**: The primary API service (api.waqi.info) that provides real-time air quality data and forecasts for locations worldwide.

- **OpenAQ**: A secondary/fallback API service that aggregates air quality data from government and research sources globally.

- **Gemini**: Google's large language model used for generating personalized air quality recommendations.

- **PM2.5**: Particulate matter with diameter 2.5 micrometers or smaller, a key pollutant in Indian urban areas.

- **PM10**: Particulate matter with diameter 10 micrometers or smaller.

- **Dominant Pollutant**: The pollutant with the highest concentration relative to its standard, determining which pollutant drives recommendations.

- **Household Profile**: A structured data object containing information about household members (child, senior, commuter, general adult) and their specific needs.

- **Recommendation Justification**: A textual explanation tying a recommendation to specific AQI data and user profile characteristics.

- **User Sub-Profile**: One of four profile types (child, senior, commuter, general adult) that determines which household member's needs are prioritized in recommendations.

## Requirements

### Requirement 1: Real-Time Air Quality Data Integration

**User Story:** As a Household Guardian, I want to receive accurate, real-time air quality information for my location, so that I can make informed decisions about outdoor activities and protective measures for my family.

#### Acceptance Criteria

1. WHEN the user requests air quality data for a location, THE System SHALL fetch AQI data from the WAQI API using the endpoint `https://api.waqi.info/feed/{location}`. The location parameter can be a city name, coordinates, or station ID.

2. WHEN the WAQI API request succeeds (HTTP 200), THE System SHALL return the AQI value, dominant pollutant, and pollutant concentrations (PM2.5, PM10, O3, NO2, SO2, CO) to the frontend.

3. WHEN the WAQI API request fails (HTTP error or timeout > 10 seconds), THE System SHALL attempt to fetch data from the OpenAQ API as fallback using the endpoint `https://api.openaq.org/v2/latest`.

4. WHEN both WAQI and OpenAQ APIs are unavailable, THE System SHALL return an informative error message indicating that live data is temporarily unavailable and suggest retrying.

5. THE System SHALL refresh cached AQI data no more frequently than every 30 minutes to avoid excessive API calls.

6. THE System SHALL display AQI data with a timestamp indicating when the reading was taken.

### Requirement 2: India-Wide Location Support

**User Story:** As a user living anywhere in India, I want to search for and select my specific location, so that I receive relevant air quality recommendations for my area.

#### Acceptance Criteria

1. THE System SHALL support location search for all Indian cities, towns, and regions using the WAQI station database.

2. WHEN the user enters a location query, THE System SHALL search for matching Indian locations and return results sorted by relevance.

3. WHEN location services are available, THE System SHALL offer to use geolocation to automatically detect the user's current position in India.

4. WHEN geolocation is used, THE System SHALL present the detected location and allow manual override through search.

5. THE System SHALL handle ambiguous location names by presenting a selection of matching Indian locations.

6. THE System SHALL cache the last-selected location in localStorage for quick access on subsequent visits.

### Requirement 3: Multi-Persona Household Profile Management

**User Story:** As a Household Guardian with multiple family members, I want to create and manage profiles for different household members, so that I receive recommendations tailored to each person's specific vulnerabilities and needs.

#### Acceptance Criteria

1. THE System SHALL support the creation of household profiles with the following sub-profile types: child, senior (elderly), commuter (general adult with commute), and general adult.

2. WHEN a profile is created, THE System SHALL capture the following mandatory fields: sub-profile type, name or identifier, and respiratory condition flag (boolean).

3. WHEN a profile is created with the commuter sub-profile type, THE System SHALL additionally capture: primary commute mode (walking, cycling, two-wheeler, four-wheeler, public transport) and commute hours (morning and evening time ranges).

4. THE System SHALL store all profiles in localStorage under the key `uaqa_profiles`.

5. WHEN multiple profiles exist, THE System SHALL present a profile selector interface allowing the user to switch between profiles.

6. THE System SHALL require confirmation before deleting a profile to prevent accidental data loss.

7. WHEN the active profile changes, THE System SHALL immediately re-generate recommendations using the new profile's characteristics.

### Requirement 4: Genuine Personalization Engine

**User Story:** As a parent of a young child, I want recommendations that specifically address my child's vulnerability to air pollution, so that I can better protect their health during high-pollution days.

#### Acceptance Criteria

1. WHEN generating recommendations for a child profile (age 0-12), THE System SHALL prioritize:
   - SchoolOutdoorActivity: recommendations for outdoor activity timing during school hours
   - PlaytimeGuidance: suggestions for indoor play alternatives when AQI exceeds 100
   - MaskGuidance: N95/N99 recommendations for outdoor exposure
   - HealthMonitoring: symptoms to watch for and pediatrician consultation thresholds

2. WHEN generating recommendations for a senior profile (age 65+), THE System SHALL prioritize:
   - Medication Reminder: COPD inhaler or asthma medication timing guidance
   - IndoorEnvironment: room-by-room ventilation recommendations
   - FallRisk: correlation between outdoor air quality and outdoor exercise safety
   - MedicalFacility Proximity: nearest hospital or clinic information when AQI exceeds 150

3. WHEN generating recommendations for a commuter profile, THE System SHALL prioritize:
   - RouteOptimization: lowest-exposure route suggestions based on commute mode
   - CommuteWindow: best and worst times to travel based on hourly pollution patterns
   - TransportModeSubstitution: suggestions for shifting to lower-emission modes

4. WHEN generating recommendations for a general adult profile, THE System SHALL balance all factors without specific emphasis.

5. THE System SHALL use Gemini to generate recommendations that visibly differ in content and tone based on the active profile type.

6. THE System SHALL verify that recommendations for different profiles at the same AQI level contain at least 30% different guidance content.

### Requirement 5: Justified Recommendation Engine

**User Story:** As a concerned family member, I want to understand why each recommendation applies to my situation, so that I can make informed decisions about which advice to follow.

#### Acceptance Criteria

1. WHEN generating any recommendation, THE System SHALL produce a justification text that explicitly ties the recommendation to:
   - The current AQI value (e.g., "Because PM2.5 is at 180 µg/m³...")
   - The dominant pollutant (e.g., "...and PM2.5 is the primary concern...")
   - The active profile's characteristics (e.g., "...children are 3x more vulnerable to PM2.5 exposure")

2. THE Justification SHALL be displayed adjacent to each recommendation in a dedicated format (e.g., italicized text, tooltip, or expanded section).

3. WHEN AQI levels change significantly (>20 points), THE System SHALL regenerate recommendations and update justifications accordingly.

4. THE System SHALL include magnitude language in justifications (e.g., "X% higher than safe limit", "Y times the WHO recommendation").

### Requirement 6: Low-Emission Daily Routines

**User Story:** As someone who commutes daily, I want guidance on how to structure my day to minimize exposure to polluted air, so that I can maintain my routine while protecting my health.

#### Acceptance Criteria

1. WHEN AQI exceeds 100, THE System SHALL provide TripChaining recommendations that suggest combining errands to minimize outdoor exposure.

2. THE System SHALL calculate BestOutdoorWindow and WorstOutdoorWindow recommendations based on:
   - Historical hourly pollution patterns for the location
   - Time of day (morning/evening commute hours)
   - Sunrise/sunset times for the current date

3. WHEN AQI exceeds 150, THE System SHALL provide MaskGuidance specifying:
   - Minimum mask type (surgical, N95, or N99) based on AQI level and dominant pollutant
   - Fit recommendations for each mask type
   - Replacement frequency guidance

4. THE System SHALL provide RouteNudge recommendations suggesting route alternatives that minimize exposure to:
   - High-traffic corridors during peak hours
   - Industrial areas when PM2.5 is dominant
   - Construction zones

5. All low-emission recommendations SHALL specify which pollutant each suggestion addresses.

### Requirement 7: Indoor Air Quality Guidance

**User Story:** As a parent wanting to protect my family at home, I want guidance on how to improve indoor air quality, so that my family can breathe clean air even when outdoor pollution is high.

#### Acceptance Criteria

1. WHEN outdoor AQI exceeds 100, THE System SHALL provide VentilationTiming recommendations specifying:
   - Optimal windows for natural ventilation (typically during low-pollution hours)
   - Duration recommendations for effective air exchange
   - Warning against ventilation during high-pollution periods

2. THE System SHALL provide AirPurifierGuidance including:
   - Recommended CADR (Clean Air Delivery Rate) based on room size and AQI
   - Placement recommendations for optimal air flow
   - Filter replacement frequency based on pollution levels

3. THE System SHALL provide PlantGuidance listing air-purifying plants effective for the dominant pollutant.

4. WHEN AQI exceeds 200, THE System SHALL recommend ProfessionalGradeAirQualitySolutions including:
   - HEPA filter specifications
   - Air quality monitor recommendations
   - Professional air duct cleaning service referrals

5. Indoor guidance SHALL be derived from outdoor AQI data rather than measured indoor data.

### Requirement 8: Sustainable Alternatives and Impact

**User Story:** As an environmentally conscious individual, I want to understand the health impact of following recommendations, so that I can make informed trade-offs between convenience and health.

#### Acceptance Criteria

1. THE System SHALL provide HealthImpactAvoided metrics for each recommendation showing:
   - Estimated PM2.5 exposure reduction (in µg/m³)
   - Percentage reduction in daily pollution exposure
   - Equivalent health benefit (e Framing: "This is equivalent to Y days in clean air")

2. THE System SHALL provide DailyPlanView showing a complete day schedule with:
   - Color-coded activity recommendations (green: safe, yellow: moderate caution, red: avoid)
   - Timing for outdoor activities, ventilation windows, and indoor alternatives

3. THE System SHALL provide ExposureFraming that contextualizes exposure in relatable terms (e.g., "Breathing this air for 1 hour is equivalent to smoking X cigarettes").

4. THE System SHALL provide SustainableAlternative suggestions for high-emission activities (e.g., "Use public transport instead of personal vehicle to reduce household emissions by 30%").

### Requirement 9: Gemini-Powered AI Recommendations

**User Story:** As a user with complex needs, I want AI-generated recommendations that synthesize air quality data with my household profile, so that I receive nuanced, context-aware advice.

#### Acceptance Criteria

1. WHEN generating recommendations, THE System SHALL call the Google Gemini API with a structured prompt containing:
   - System instructions defining role and constraints
   - User profile data (sub-profile type, respiratory condition, commute details)
   - Live AQI data (current levels, dominant pollutant, pollutant breakdown)
   - Location context (city name, station ID)

2. THE System SHALL use the google-genai SDK for server-side Gemini calls only; the API key SHALL never be exposed to the client.

3. THE Gemini response SHALL conform to the following JSON schema:

```json
{
  "type": "object",
  "properties": {
    "recommendations": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "category": {
            "type": "string",
            "enum": ["outdoor", "indoor", "commute", "health", "general"]
          },
          "title": { "type": "string" },
          "action": { "type": "string" },
          "justification": { "type": "string" },
          "priority": {
            "type": "string",
            "enum": ["high", "medium", "low"]
          },
          "aqiThreshold": { "type": "integer" },
          "profileTarget": {
            "type": "string",
            "enum": ["child", "senior", "commuter", "general"]
          },
          "healthImpact": {
            "type": "object",
            "properties": {
              "exposureReduction": { "type": "string" },
              "equivalentDays": { "type": "string" }
            }
          }
        },
        "required": ["category", "title", "action", "justification", "priority", "aqiThreshold", "profileTarget"]
      }
    },
    "dominantPollutant": { "type": "string" },
    "overallRiskLevel": {
      "type": "string",
      "enum": ["low", "moderate", "high", "severe", "emergency"]
    },
    "summary": { "type": "string" }
  },
  "required": ["recommendations", "dominantPollutant", "overallRiskLevel", "summary"]
}
```

4. THE System SHALL validate Gemini responses against the schema and reject invalid responses with a retry attempt (maximum 3 attempts).

5. THE System SHALL implement a 5-second timeout for Gemini API calls with fallback to cached recommendations.

### Requirement 10: API Layer Requirements

**User Story:** As a frontend developer, I want a well-defined API layer that handles data fetching, caching, and rate limiting, so that the frontend can reliably display air quality recommendations.

#### Acceptance Criteria

1. THE Backend SHALL expose the following endpoints:
   - `GET /api/aqi/:location` - Fetch AQI data for a location
   - `GET /api/recommendations` - Accept query params (location, profileId) and return AI-generated recommendations
   - `GET /api/locations/search?q=query` - Search for Indian locations
   - `GET /api/profiles` - List all profiles
   - `POST /api/profiles` - Create a new profile
   - `PUT /api/profiles/:id` - Update a profile
   - `DELETE /api/profiles/:id` - Delete a profile

2. THE System SHALL implement response caching with the following TTL values:
   - AQI data: 30 minutes
   - Location search results: 24 hours
   - AI recommendations: 15 minutes

3. THE System SHALL implement rate limiting of 60 requests per minute per IP address.

4. THE System SHALL return appropriate HTTP status codes:
   - 200 for successful responses
   - 400 for invalid request parameters
   - 401 for unauthorized requests
   - 404 for not found
   - 429 for rate limit exceeded
   - 500 for server errors

5. THE System SHALL log all API errors with request IDs for debugging.

### Requirement 11: Security and Environment Variables

**User Story:** As a security-conscious developer, I want sensitive credentials to be properly managed, so that the application is secure against credential exposure.

#### Acceptance Criteria

1. THE System SHALL require the following environment variables:
   - `WAQI_API_KEY` - API key for WAQI service
   - `GOOGLE_API_KEY` - API key for Google Gemini
   - `OPENAQ_API_KEY` - API key for OpenAQ service (optional, may use anonymous access)
   - `PORT` - Server port (default 3000)
   - `NODE_ENV` - Environment (development, production)

2. THE System SHALL reject requests with missing or invalid API keys.

3. THE System SHALL never expose API keys to the client; all external API calls SHALL be made from the server.

4. THE System SHALL implement input validation for all user inputs:
   - Location names: alphanumeric with spaces, commas, and standard punctuation
   - Profile IDs: UUID format
   - AQI threshold values: integers between 0 and 500

5. THE System SHALL sanitize all user inputs to prevent injection attacks.

6. THE System SHALL enable CORS with explicit origin whitelist (no wildcard).

### Requirement 12: Frontend Requirements

**User Story:** As a user, I want a clean, responsive interface that works on mobile and desktop, so that I can easily access air quality information on any device.

#### Acceptance Criteria

1. THE Frontend SHALL be built with React + TypeScript + Vite + Tailwind CSS.

2. THE Frontend SHALL be fully responsive with breakpoints at 640px, 768px, 1024px, and 1280px.

3. THE Frontend SHALL implement the following pages/views:
   - Dashboard (current AQI, recommendations, profile selector)
   - Location Search
   - Profile Management (create, edit, delete)
   - Daily Plan View

4. THE Frontend SHALL display a prominent AQI indicator with color coding:
   - Green: 0-50 (Good)
   - Yellow: 51-100 (Moderate)
   - Orange: 101-150 (Unhealthy for Sensitive Groups)
   - Red: 151-200 (Unhealthy)
   - Purple: 201-300 (Very Unhealthy)
   - Maroon: 301+ (Hazardous)

5. THE Frontend SHALL provide offline caching of the last successful data response for graceful degradation.

6. THE Frontend SHALL implement proper loading states and error messages for all async operations.

### Requirement 13: Accessibility Requirements (WCAG 2.2 AA)

**User Story:** As a user with disabilities, I want an accessible interface that meets WCAG 2.2 AA standards, so that I can independently use the application.

#### Acceptance Criteria

1. THE System SHALL comply with WCAG 2.2 Level AA success criteria.

2. THE System SHALL provide text alternatives for all non-text content (alt text for icons, aria-labels for interactive elements).

3. THE System SHALL ensure sufficient color contrast (4.5:1 for normal text, 3:1 for large text).

4. THE System SHALL be fully navigable using keyboard-only (Tab, Enter, Arrow keys).

5. THE System SHALL provide focus indicators for all interactive elements.

6. THE System SHALL support screen readers with proper ARIA labels and roles.

7. THE System SHALL implement skip-to-content links for main content.

8. THE System SHALL provide status updates via aria-live regions for dynamic content changes.

9. THE System SHALL ensure touch targets are at least 44x44 pixels for mobile users.

10. THE System SHALL support reduced motion preferences for users with vestibular disorders.

11. THE System SHALL provide a high-contrast mode toggle.

### Requirement 14: Testing Requirements

**User Story:** As a developer, I want comprehensive test coverage to ensure the application works correctly and catches regressions, so that I can confidently deploy changes.

#### Acceptance Criteria

1. THE System SHALL maintain minimum test coverage targets:
   - Unit tests: 80% line coverage
   - Integration tests: 70% line coverage
   - End-to-end tests: Critical user paths covered

2. THE Backend SHALL implement tests using Jest and Supertest:
   - Unit tests for utility functions (AQI data parsing, validation)
   - Integration tests for API endpoints
   - Mock external API calls to ensure deterministic tests

3. THE Frontend SHALL implement tests using Vitest:
   - Unit tests for React components
   - Snapshot tests for UI stability
   - Integration tests for user flows

4. THE System SHALL implement end-to-end tests using Playwright covering:
   - Location search and selection
   - Profile creation and switching
   - Dashboard loading with recommendations
   - Error handling for API failures

5. THE System SHALL implement property-based tests for:
   - AQI data parsing and transformation
   - Profile validation logic
   - Gemini response schema validation

6. THE System SHALL run tests in CI on every pull request and block merges on test failures.

7. THE System SHALL generate and publish test coverage reports on every CI run.

### Requirement 15: Deployment and CI/CD Requirements

**User Story:** As a deployment manager, I want automated CI/CD pipelines that validate code quality and automatically deploy to staging, so that releases are reliable and efficient.

#### Acceptance Criteria

1. THE System SHALL use GitHub Actions for CI/CD with a single branch (main) as the deployment target.

2. THE CI pipeline SHALL run on every push and pull request:
   - Lint (ESLint) with no warnings
   - TypeScript type checking (tsc --noEmit)
   - Unit and integration tests
   - Build verification (npm run build)

3. THE System SHALL block merges to main if:
   - Any lint rule fails
   - TypeScript compilation has errors
   - Any test fails
   - Build fails

4. THE Backend SHALL deploy to Render (free-tier) on pushes to main.

5. THE Frontend SHALL deploy to Vercel (free-tier) on pushes to main.

6. THE System SHALL maintain separate environment configurations for development, staging, and production.

### Requirement 16: Error Handling and Resilience

**User Story:** As a user, I want the application to gracefully handle errors and provide helpful guidance, so that I can continue using the app even when things go wrong.

#### Acceptance Criteria

1. WHEN an external API (WAQI, OpenAQ, Gemini) fails, THE System SHALL:
   - Log the error with context
   - Return a user-friendly error message
   - Offer a retry option (for user-initiated actions)
   - Use cached data when available

2. THE System SHALL implement circuit breaker pattern for external APIs after 5 consecutive failures.

3. THE System SHALL implement graceful degradation:
   - Show last known AQI data when live data is unavailable
   - Show cached recommendations when Gemini is unavailable
   - Show simplified UI when profile data is unavailable

4. THE System SHALL validate all user inputs before processing and return specific error messages for validation failures.

### Requirement 17: Performance Requirements

**User Story:** As a user on mobile data, I want the application to load quickly, so that I can check air quality even with slow connections.

#### Acceptance Criteria

1. THE Frontend SHALL achieve Core Web Vitals scores of:
   - LCP (Largest Contentful Paint) < 2.5 seconds
   - FID (First Input Delay) < 100 ms
   - CLS (Cumulative Layout Shift) < 0.1

2. THE Backend SHALL respond to API requests within 200 ms for cached data and 2 seconds for live data.

3. THE Frontend SHALL implement lazy loading for non-critical components.

4. THE Frontend SHALL cache static assets with long TTL (1 year for hashed bundles).

5. THE System SHALL minimize API calls by:
   - Caching AQI data for 30 minutes
   - Caching recommendations for 15 minutes
   - Debouncing search input to 300 ms

## Appendices

### Appendix A: Profile Model Schema

```typescript
interface HouseholdProfile {
  id: string; // UUID
  name: string;
  subProfileType: 'child' | 'senior' | 'commuter' | 'general';
  hasRespiratoryCondition: boolean;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

interface CommuterProfile extends HouseholdProfile {
  subProfileType: 'commuter';
  commuteMode: 'walking' | 'cycling' | 'two-wheeler' | 'four-wheeler' | 'public_transport';
  commuteHours: {
    morningStart: string; // HH:MM
    morningEnd: string;
    eveningStart: string;
    eveningEnd: string;
  };
}

type Profile = HouseholdProfile | CommuterProfile;
```

### Appendix B: Caching Strategy

| Data Type | Cache Key | TTL | Storage |
|-----------|-----------|-----|---------|
| AQI Data | `aqi:{locationHash}` | 30 min | In-memory (node-cache) |
| Location Search | `loc:search:{queryHash}` | 24 hours | In-memory (node-cache) |
| Gemini Recommendations | `rec:{locationHash}:{profileId}` | 15 min | In-memory (node-cache) |

### Appendix C: AQI Color Coding Reference

| AQI Range | Category | Color | Health Message |
|-----------|----------|-------|----------------|
| 0-50 | Good | Green | Air quality is satisfactory |
| 51-100 | Moderate | Yellow | Sensitive individuals should limit outdoor exertion |
| 101-150 | Unhealthy for Sensitive Groups | Orange | Children, elderly, and those with respiratory conditions should limit outdoor exertion |
| 151-200 | Unhealthy | Red | Everyone may begin to experience health effects |
| 201-300 | Very Unhealthy | Purple | Health warnings of emergency conditions |
| 301-500 | Hazardous | Maroon | Health alert: everyone may experience serious health effects |

### Appendix D: Gemini Prompt Template

```
System Instruction:
You are an air quality expert and health advisor specializing in Indian urban pollution.
Your role is to provide personalized, evidence-based recommendations for families
navigating air pollution in Indian cities. Always justify recommendations with
specific AQI data and health research.

User Profile:
- Profile Type: {subProfileType}
- Respiratory Condition: {hasRespiratoryCondition}
- Location: {cityName}
- Commute Mode: {commuteMode || 'N/A'}
- Commute Hours: {commuteHours || 'N/A'}

Current Air Quality Data:
- AQI: {aqiValue}
- Dominant Pollutant: {dominantPollutant}
- PM2.5: {pm25} µg/m³
- PM10: {pm10} µg/m³
- O3: {o3} µg/m³
- NO2: {no2} µg/m³
- SO2: {so2} µg/m³
- CO: {co} µg/m³

Generate 5-7 prioritized recommendations following this structure:
1. Each recommendation must include a justification tied to the AQI data
2. Recommendations must be tailored to the profile type
3. For children: focus on school activities, play time, and symptom monitoring
4. For seniors: focus on medication timing, indoor safety, and medical access
5. For commuters: focus on route optimization and timing
6. Include health impact metrics where applicable

Respond in the specified JSON format only. Do not include any additional text.
```

### Appendix E: API Response Timeouts

| API | Timeout | Retry Attempts | Fallback |
|-----|---------|----------------|----------|
| WAQI | 10 seconds | 1 | OpenAQ |
| OpenAQ | 10 seconds | 1 | Cached AQI + error message |
| Gemini | 5 seconds | 2 | Cached recommendations |
| Frontend requests | 30 seconds | 0 | Timeout error |