# Design Document: Urban Air Quality Assistant

## Overview

A full-stack web application providing AI-powered air quality recommendations for Indian households. Built with a monorepo structure using Express (backend) and React + TypeScript + Vite + Tailwind CSS (frontend).

## Architecture

```
urban-air-quality-app/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── aqiController.ts
│   │   │   ├── recommendationController.ts
│   │   │   ├── locationController.ts
│   │   │   └── profileController.ts
│   │   ├── services/
│   │   │   ├── waqiService.ts
│   │   │   ├── openaqService.ts
│   │   │   ├── geminiService.ts
│   │   │   └── cacheService.ts
│   │   ├── middleware/
│   │   │   ├── errorHandler.ts
│   │   │   ├── rateLimiter.ts
│   │   │   └── validation.ts
│   │   ├── routes/
│   │   │   ├── aqiRoutes.ts
│   │   │   ├── recommendationRoutes.ts
│   │   │   ├── locationRoutes.ts
│   │   │   └── profileRoutes.ts
│   │   ├── types/
│   │   │   ├── aqi.ts
│   │   │   ├── profile.ts
│   │   │   └── recommendation.ts
│   │   ├── utils/
│   │   │   ├── validation.ts
│   │   │   └── constants.ts
│   │   └── index.ts
│   ├── tests/
│   │   ├── unit/
│   │   └── integration/
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── dashboard/
│   │   │   ├── profile/
│   │   │   └── recommendations/
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── LocationSearch.tsx
│   │   │   ├── ProfileManagement.tsx
│   │   │   └── DailyPlan.tsx
│   │   ├── hooks/
│   │   │   ├── useAQI.ts
│   │   │   ├── useProfiles.ts
│   │   │   └── useRecommendations.ts
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   └── aqiService.ts
│   │   ├── store/
│   │   │   └── profileStore.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── tests/
│   │   ├── unit/
│   │   ├── integration/
│   │   └── e2e/
│   ├── package.json
│   └── vite.config.ts
├── package.json
├── .env.example
└── README.md
```

## Components and Interfaces

### Backend Controllers

| Component | Location | Responsibility |
|-----------|----------|----------------|
| `aqiController.ts` | `backend/src/controllers/` | Handles AQI data fetching and caching, delegates to WAQI/OpenAQ services |
| `recommendationController.ts` | `backend/src/controllers/` | Orchestrates recommendation generation using Gemini service |
| `locationController.ts` | `backend/src/controllers/` | Handles location search queries and geolocation support |
| `profileController.ts` | `backend/src/controllers/` | CRUD operations for household profiles stored in localStorage |

### Backend Services

| Component | Location | Responsibility | Interface |
|-----------|----------|----------------|-----------|
| `waqiService.ts` | `backend/src/services/` | Primary AQI data provider | `getAQI(location: string \| {lat, lon}): Promise<AQIData \| null>` |
| `openaqService.ts` | `backend/src/services/` | Fallback AQI provider | `getAQI(location: {lat, lon}): Promise<AQIData \| null>` |
| `geminiService.ts` | `backend/src/services/` | AI recommendation generation | `generateRecommendations(profile: Profile, aqi: AQIData): Promise<GeminiRecommendationResponse>` |
| `cacheService.ts` | `backend/src/services/` | In-memory caching layer | `getAQI(key), setAQI(key, data), getRecommendations(key), setRecommendations(key, data)` |

### Backend Middleware

| Component | Location | Responsibility |
|-----------|----------|----------------|
| `errorHandler.ts` | `backend/src/middleware/` | Centralized error handling, user-friendly messages, request ID tracking |
| `rateLimiter.ts` | `backend/src/middleware/` | 60 requests/minute limit per IP, 429 response with retry-after |
| `validation.ts` | `backend/src/middleware/` | Zod schema validation for all inputs |

### Frontend Components

| Component | Location | Responsibility | Interface |
|-----------|----------|----------------|-----------|
| `AQIIndicator` | `frontend/src/components/common/` | Displays AQI with color coding | `AQIIndicatorProps { aqi: number, showDetails?: boolean, size?: 'small' \| 'medium' \| 'large' }` |
| `ProfileSelector` | `frontend/src/components/profile/` | Profile switching UI | `ProfileSelectorProps { profiles, activeProfileId, onSelect, onCreate, onEdit, onDelete }` |
| `RecommendationCard` | `frontend/src/components/recommendations/` | Individual recommendation display | `RecommendationCardProps { recommendation, onDismiss? }` |
| `Dashboard` | `frontend/src/pages/` | Main view with AQI + recommendations | N/A |
| `LocationSearch` | `frontend/src/pages/` | Location search interface | N/A |
| `ProfileManagement` | `frontend/src/pages/` | Profile CRUD interface | N/A |
| `DailyPlan` | `frontend/src/pages/` | Daily schedule view | N/A |

### Frontend Hooks

| Component | Location | Responsibility | Interface |
|-----------|----------|----------------|-----------|
| `useAQI` | `frontend/src/hooks/` | AQI data fetching and caching | `fetchAQI(location), currentAQI, isLoadingAQI, aqiError` |
| `useProfiles` | `frontend/src/hooks/` | Profile state management | `profiles, activeProfileId, addProfile, updateProfile, deleteProfile, setActiveProfile` |
| `useRecommendations` | `frontend/src/hooks/` | Recommendation fetching | `fetchRecommendations(location, profileId), recommendations, isLoadingRecommendations` |

### Service Interfaces

```typescript
// AQI Service Interface
interface AQIService {
  getAQI(location: string | { lat: number; lon: number }): Promise<AQIData | null>;
}

// Recommendation Service Interface
interface RecommendationService {
  generateRecommendations(profile: Profile, aqiData: AQIData): Promise<GeminiRecommendationResponse>;
}

// Cache Service Interface
interface CacheService {
  getAQI(locationHash: string): AQIData | undefined;
  setAQI(locationHash: string, data: AQIData): void;
  getRecommendations(locationHash: string, profileId: string): GeminiRecommendationResponse | undefined;
  setRecommendations(locationHash: string, profileId: string, data: GeminiRecommendationResponse): void;
  getLocationSearch(queryHash: string): Location[] | undefined;
  setLocationSearch(queryHash: string, data: Location[]): void;
}
```

## Data Models

### AQI Data Response

```typescript
interface AQIData {
  aqi: number;
  city: string;
  station: {
    name: string;
    id: string;
    coordinates: {
      lat: number;
      lon: number;
    };
  };
  dominantPollutant: string;
  pollutants: {
    pm25: number;
    pm10: number;
    o3: number;
    no2: number;
    so2: number;
    co: number;
  };
  timestamp: string;
  iaqi: {
    [key: string]: { v: number };
  };
}

interface Location {
  id: string;
  name: string;
  city: string;
  country: string;
  coordinates: {
    lat: number;
    lon: number;
  };
}

interface Recommendation {
  category: 'outdoor' | 'indoor' | 'commute' | 'health' | 'general';
  title: string;
  action: string;
  justification: string;
  priority: 'high' | 'medium' | 'low';
  aqiThreshold: number;
  profileTarget: 'child' | 'senior' | 'commuter' | 'general';
  healthImpact?: {
    exposureReduction: string;
    equivalentDays: string;
  };
}

interface GeminiRecommendationResponse {
  recommendations: Recommendation[];
  dominantPollutant: string;
  overallRiskLevel: 'low' | 'moderate' | 'high' | 'severe' | 'emergency';
  summary: string;
}

interface Profile {
  id: string;
  name: string;
  subProfileType: 'child' | 'senior' | 'commuter' | 'general';
  hasRespiratoryCondition: boolean;
  commuteMode?: 'walking' | 'cycling' | 'two-wheeler' | 'four-wheeler' | 'public_transport';
  commuteHours?: {
    morningStart: string;
    morningEnd: string;
    eveningStart: string;
    eveningEnd: string;
  };
  createdAt: string;
  updatedAt: string;
}
```

## API Endpoints

### AQI Endpoints

```
GET /api/aqi/:location
- location: city name, coordinates (lat,lon), or station ID
- Query params: includeNearby (boolean) - include nearby stations
- Response: AQIData
- Cache: 30 minutes
```

### Recommendation Endpoints

```
GET /api/recommendations
- Query params:
  - location (required): city name or coordinates
  - profileId (required): UUID of the profile
- Response: GeminiRecommendationResponse
- Cache: 15 minutes
- Timeout: 5 seconds, fallback to cached recommendations
```

### Location Endpoints

```
GET /api/locations/search?q=query
- Query params:
  - q (required): search query string
  - country: filter by country code (default: IN)
- Response: Location[]
- Cache: 24 hours
```

### Profile Endpoints

```
GET /api/profiles
- Response: Profile[] (from localStorage cache)

POST /api/profiles
- Body: Partial<Profile>
- Response: Profile (with generated UUID)
- Validation: required fields based on subProfileType

PUT /api/profiles/:id
- Body: Partial<Profile>
- Response: Updated Profile

DELETE /api/profiles/:id
- Response: { success: true }
- Confirmation required on frontend
```

## Service Layer Design

### WAQI Service (Primary)

```typescript
class WAQIService {
  private baseUrl = 'https://api.waqi.info/feed';
  private apiKey: string;

  async getAQI(location: string | { lat: number; lon: number }): Promise<AQIData | null> {
    const locationParam = typeof location === 'string' 
      ? location 
      : `${location.lat};${location.lon}`;
    
    const url = `${this.baseUrl}/${locationParam}/?token=${this.apiKey}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    
    if (!response.ok) return null;
    
    const data = await response.json();
    if (data.status !== 'ok') return null;
    
    return this.transformResponse(data.data);
  }

  private transformResponse(data: WAQIRawResponse): AQIData {
    return {
      aqi: data.aqi,
      city: data.city.name,
      station: {
        name: data.city.name,
        id: data.idx?.toString() || '',
        coordinates: {
          lat: data.city.geo[0],
          lon: data.city.geo[1]
        }
      },
      dominantPollutant: data.dominentpol || 'pm25',
      pollutants: {
        pm25: data.iaqi.pm25?.v || 0,
        pm10: data.iaqi.pm10?.v || 0,
        o3: data.iaqi.o3?.v || 0,
        no2: data.iaqi.no2?.v || 0,
        so2: data.iaqi.so2?.v || 0,
        co: data.iaqi.co?.v || 0
      },
      timestamp: data.time.s || new Date().toISOString(),
      iaqi: data.iaqi
    };
  }
}
```

### OpenAQ Service (Fallback)

```typescript
class OpenAQService {
  private baseUrl = 'https://api.openaq.org/v2/latest';
  
  async getAQI(location: { lat: number; lon: number }): Promise<AQIData | null> {
    const params = new URLSearchParams({
      coordinates: `${location.lat},${location.lon}`,
      radius: '100',
      limit: '1'
    });
    
    const response = await fetch(`${this.baseUrl}?${params}`, {
      signal: AbortSignal.timeout(10000)
    });
    
    if (!response.ok) return null;
    
    const data = await response.json();
    if (!data.results?.length) return null;
    
    return this.transformResponse(data.results[0]);
  }
}
```

### Gemini Service

```typescript
class GeminiService {
  private client: GoogleGenerativeAI;
  private model: string;
  
  async generateRecommendations(
    profile: Profile,
    aqiData: AQIData
  ): Promise<GeminiRecommendationResponse> {
    const prompt = this.buildPrompt(profile, aqiData);
    
    try {
      const result = await this.client.getGenerativeModel({ model: this.model })
        .generateContent(prompt, { signal: AbortSignal.timeout(5000) });
      
      const response = await result.response;
      const text = response.text();
      
      // Parse JSON response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('No JSON found in response');
      
      const parsed = JSON.parse(jsonMatch[0]);
      return this.validateResponse(parsed);
    } catch (error) {
      // Return cached recommendations if available
      return this.getCachedRecommendations(profile.id, aqiData.city);
    }
  }

  private buildPrompt(profile: Profile, aqiData: AQIData): string {
    return `System Instruction:
You are an air quality expert and health advisor specializing in Indian urban pollution.

User Profile:
- Profile Type: ${profile.subProfileType}
- Respiratory Condition: ${profile.hasRespiratoryCondition}
- Location: ${aqiData.city}
- Commute Mode: ${profile.commuteMode || 'N/A'}
- Commute Hours: ${profile.commuteHours ? JSON.stringify(profile.commuteHours) : 'N/A'}

Current Air Quality Data:
- AQI: ${aqiData.aqi}
- Dominant Pollutant: ${aqiData.dominantPollutant}
- PM2.5: ${aqiData.pollutants.pm25} µg/m³
- PM10: ${aqiData.pollutants.pm10} µg/m³
- O3: ${aqiData.pollutants.o3} µg/m³
- NO2: ${aqiData.pollutants.no2} µg/m³
- SO2: ${aqiData.pollutants.so2} µg/m³
- CO: ${aqiData.pollutants.co} µg/m³

Generate 5-7 recommendations in JSON format.`;
  }
}
```

### Cache Service

```typescript
import NodeCache from 'node-cache';

class CacheService {
  private aqiCache = new NodeCache({ stdTTL: 1800 }); // 30 min
  private locationCache = new NodeCache({ stdTTL: 86400 }); // 24 hours
  private recommendationCache = new NodeCache({ stdTTL: 900 }); // 15 min

  getAQI(locationHash: string): AQIData | undefined {
    return this.aqiCache.get<AQIData>(locationHash);
  }

  setAQI(locationHash: string, data: AQIData): void {
    this.aqiCache.set(locationHash, data);
  }

  getRecommendations(locationHash: string, profileId: string): GeminiRecommendationResponse | undefined {
    return this.recommendationCache.get<GeminiRecommendationResponse>(
      `${locationHash}:${profileId}`
    );
  }

  setRecommendations(
    locationHash: string,
    profileId: string,
    data: GeminiRecommendationResponse
  ): void {
    this.recommendationCache.set(`${locationHash}:${profileId}`, data);
  }
}
```

## Frontend Design

### State Management (Zustand)

```typescript
interface AppState {
  // AQI State
  currentAQI: AQIData | null;
  isLoadingAQI: boolean;
  aqiError: string | null;
  
  // Profile State
  profiles: Profile[];
  activeProfileId: string | null;
  
  // Recommendations
  recommendations: GeminiRecommendationResponse | null;
  isLoadingRecommendations: boolean;
  
  // Location
  selectedLocation: Location | null;
  searchResults: Location[];
  
  // Actions
  fetchAQI: (location: string) => Promise<void>;
  fetchRecommendations: (location: string, profileId: string) => Promise<void>;
  addProfile: (profile: Omit<Profile, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateProfile: (id: string, updates: Partial<Profile>) => void;
  deleteProfile: (id: string) => void;
  setActiveProfile: (id: string) => void;
}
```

### AQI Display Component

```typescript
interface AQIIndicatorProps {
  aqi: number;
  showDetails?: boolean;
  size?: 'small' | 'medium' | 'large';
}

function getAQICategory(aqi: number): {
  label: string;
  color: string;
  bgColor: string;
} {
  if (aqi <= 50) return { label: 'Good', color: 'text-green-800', bgColor: 'bg-green-500' };
  if (aqi <= 100) return { label: 'Moderate', color: 'text-yellow-800', bgColor: 'bg-yellow-500' };
  if (aqi <= 150) return { label: 'Unhealthy for Sensitive', color: 'text-orange-800', bgColor: 'bg-orange-500' };
  if (aqi <= 200) return { label: 'Unhealthy', color: 'text-red-800', bgColor: 'bg-red-500' };
  if (aqi <= 300) return { label: 'Very Unhealthy', color: 'text-purple-800', bgColor: 'bg-purple-500' };
  return { label: 'Hazardous', color: 'text-red-900', bgColor: 'bg-red-700' };
}
```

### Profile Selector Component

```typescript
interface ProfileSelectorProps {
  profiles: Profile[];
  activeProfileId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

function ProfileBadge({ profile }: { profile: Profile }) {
  const icons = {
    child: '👶',
    senior: '👴',
    commuter: '🚗',
    general: '👤'
  };
  
  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white shadow">
      <span className="text-xl">{icons[profile.subProfileType]}</span>
      <span className="font-medium">{profile.name}</span>
      {profile.hasRespiratoryCondition && (
        <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded">
          Respiratory
        </span>
      )}
    </div>
  );
}
```

### Recommendation Card Component

```typescript
interface RecommendationCardProps {
  recommendation: Recommendation;
  onDismiss?: () => void;
}

function RecommendationCard({ 
  recommendation, 
  onDismiss 
}: RecommendationCardProps) {
  const priorityColors = {
    high: 'border-l-red-500',
    medium: 'border-l-yellow-500',
    low: 'border-l-green-500'
  };
  
  return (
    <div 
      className={`bg-white rounded-lg shadow p-4 border-l-4 ${priorityColors[recommendation.priority]}`}
      role="article"
      aria-labelledby={`rec-title-${recommendation.title}`}
    >
      <div className="flex justify-between items-start">
        <div>
          <span className="text-xs uppercase tracking-wide text-gray-500">
            {recommendation.category}
          </span>
          <h3 
            id={`rec-title-${recommendation.title}`}
            className="font-semibold text-gray-900 mt-1"
          >
            {recommendation.title}
          </h3>
        </div>
        <span className={`px-2 py-1 text-xs rounded ${
          recommendation.priority === 'high' ? 'bg-red-100 text-red-800' :
          recommendation.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
          'bg-green-100 text-green-800'
        }`}>
          {recommendation.priority}
        </span>
      </div>
      
      <p className="mt-2 text-gray-700">{recommendation.action}</p>
      
      <div className="mt-3 p-3 bg-blue-50 rounded text-sm text-blue-800">
        <strong>Why:</strong> {recommendation.justification}
      </div>
      
      {recommendation.healthImpact && (
        <div className="mt-2 text-sm text-green-700">
          Health impact: {recommendation.healthImpact.exposureReduction}
        </div>
      )}
      
      <button
        onClick={onDismiss}
        className="mt-2 text-gray-400 hover:text-gray-600"
        aria-label="Dismiss recommendation"
      >
        <XMarkIcon className="w-5 h-5" />
      </button>
    </div>
  );
}
```

## Caching Strategy

| Data Type | Cache Key | TTL | Storage |
|-----------|-----------|-----|---------|
| AQI Data | `aqi:{locationHash}` | 30 min | node-cache (in-memory) |
| Location Search | `loc:search:{queryHash}` | 24 hours | node-cache (in-memory) |
| Gemini Recommendations | `rec:{locationHash}:{profileId}` | 15 min | node-cache (in-memory) |

## Correctness Properties

### Property 1: AQI Data Transformation Consistency

Given a raw WAQI API response, the `transformResponse` function must always produce an AQIData object where:
- `aqi` is a number between 0 and 500 (or the API value if outside range)
- `pollutants.{key}` values are non-negative numbers
- `dominantPollutant` is one of: 'pm25', 'pm10', 'o3', 'no2', 'so2', 'co', or 'na'

**Validates: Requirements 1.2, 1.5**

### Property 2: Profile Validation Integrity

A profile is valid if and only if:
- `subProfileType` matches one of: 'child', 'senior', 'commuter', 'general'
- For 'commuter' type: `commuteMode` and `commuteHours` are defined
- For all types: `name` is non-empty string, `hasRespiratoryCondition` is boolean
- `id` is a valid UUID v4

**Validates: Requirements 3.2, 3.3, 11.4**

### Property 3: Recommendation Response Schema Compliance

All Gemini responses must validate against this JSON schema:
```typescript
const recommendationSchema = z.object({
  recommendations: z.array(z.object({
    category: z.enum(['outdoor', 'indoor', 'commute', 'health', 'general']),
    title: z.string().min(1),
    action: z.string().min(1),
    justification: z.string().min(1),
    priority: z.enum(['high', 'medium', 'low']),
    aqiThreshold: z.number().int().min(0).max(500),
    profileTarget: z.enum(['child', 'senior', 'commuter', 'general']),
    healthImpact: z.object({
      exposureReduction: z.string(),
      equivalentDays: z.string()
    }).optional()
  })),
  dominantPollutant: z.string(),
  overallRiskLevel: z.enum(['low', 'moderate', 'high', 'severe', 'emergency']),
  summary: z.string().min(1)
});
```

**Validates: Requirements 9.3, 9.4**

### Property 4: AQI Category Boundaries

The AQI category classification must be consistent:
- AQI 0-50 → 'Good' (green)
- AQI 51-100 → 'Moderate' (yellow)
- AQI 101-150 → 'Unhealthy for Sensitive Groups' (orange)
- AQI 151-200 → 'Unhealthy' (red)
- AQI 201-300 → 'Very Unhealthy' (purple)
- AQI 301+ → 'Hazardous' (maroon)

**Validates: Requirement 12.4**

### Property 5: Cache Key Determinism

For a given location string, the hash must always produce the same cache key:
```typescript
// Same location string → same hash
hashFunction('Delhi') === hashFunction('Delhi') // always true

// Different location strings → different hashes (high probability)
hashFunction('Delhi') !== hashFunction('Mumbai') // extremely high probability
```

**Validates: Requirement 10.2**

## Security Design

### Environment Variables

```bash
# Required
WAQI_API_KEY=your_waqi_api_key
GOOGLE_API_KEY=your_google_gemini_api_key

# Optional
OPENAQ_API_KEY=your_openaq_api_key
NODE_ENV=development
PORT=3000
CORS_ORIGIN=http://localhost:5173
```

### Security Measures

1. **API Key Protection**: All external API calls made server-side; keys never exposed to client
2. **Input Validation**: Zod schemas for all user inputs
3. **CORS**: Explicit origin whitelist, no wildcard
4. **Rate Limiting**: 60 requests/minute per IP
5. **Circuit Breaker**: After 5 consecutive API failures, stop calling temporarily
6. **Sanitization**: All inputs sanitized to prevent injection

### Error Handling Strategy

| Scenario | Handling |
|----------|----------|
| WAQI API failure | Fallback to OpenAQ, then cached data, then error message |
| OpenAQ API failure | Cached AQI + user-friendly error message |
| Gemini API failure | Cached recommendations + fallback message |
| Profile validation | Specific error messages per field |
| Rate limit exceeded | 429 status with retry-after header |
| Server error | 500 status with request ID for debugging |

## Performance Targets

| Metric | Target | Implementation |
|--------|--------|----------------|
| LCP | <2.5s | Lazy loading, cached static assets |
| FID | <100ms | Optimized React rendering, code splitting |
| CLS | <0.1 | Fixed dimensions for images, skeleton loading |
| API (cached) | <200ms | In-memory caching |
| API (live) | <2s | 10s timeout with fallback |

## Deployment Architecture

### CI/CD Pipeline (GitHub Actions)

```yaml
name: CI/CD

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: cd backend && npm ci
      - run: cd backend && npm run lint
      - run: cd backend && npm run type-check
      - run: cd backend && npm test -- --coverage
      - run: cd backend && npm run build

  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm test -- --coverage
      - run: npm run build

  deploy-backend:
    needs: backend
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: cd backend && npm ci
      - run: npm run build
      - uses: render.com/github-action@v1
        with:
          service_id: ${{ secrets.RENDER_BACKEND_SERVICE_ID }}
          api_key: ${{ secrets.RENDER_API_KEY }}

  deploy-frontend:
    needs: frontend
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: amondnet/vercel-action@v25
        with:
          vercel_token: ${{ secrets.VERCEL_TOKEN }}
          vercel_org_id: ${{ secrets.VERCEL_ORG_ID }}
          vercel_project_id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel_args: '--prod'
```

### Deployment Targets

- **Backend**: Render (free-tier Linux web service)
- **Frontend**: Vercel (automatic deployments from Git)
- **Environment**: Separate configurations for development, staging, production