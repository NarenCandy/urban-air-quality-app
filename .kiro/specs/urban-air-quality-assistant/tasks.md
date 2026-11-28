# Implementation Plan: Urban Air Quality Assistant

## Overview

This implementation plan covers the development of a full-stack web application for air quality monitoring and AI-powered recommendations. The application uses a monorepo structure with Express/TypeScript backend and React/TypeScript/Vite/Tailwind CSS frontend. Tasks are organized into 5 phases: Project Setup, Backend Development, Frontend Development, Testing, and Deployment. Each task references specific requirements and includes effort estimates.

## Tasks

- [x] 1. Set up monorepo structure and project configuration
  - Create root package.json with workspace configuration
  - Set up npm workspaces for backend and frontend directories
  - Configure TypeScript root tsconfig.json with paths
  - Create .gitignore with proper exclusions (node_modules, .env, build outputs)
  - Initialize Git repository and create .github directory for CI/CD
  - _Requirements: 11.1, 15.1_
  - Effort: M
  - Dependencies: -

- [x] 2. Configure backend project structure and dependencies
  - Create backend/package.json with Express, node-cache, zod, google-genai
  - Set up TypeScript with strict mode (backend/tsconfig.json)
  - Configure ESLint with TypeScript and Prettier
  - Create .env.example with WAQI_API_KEY, GOOGLE_API_KEY, OPENAQ_API_KEY, PORT
  - Set up Jest with TypeScript support for testing
  - _Requirements: 11.1, 11.2, 11.6, 14.2_
  - Effort: M
  - Dependencies: 1

- [x] 3. Configure frontend project structure and dependencies
  - Create React app with Vite and TypeScript (npm create vite@latest frontend -- --template react-ts)
  - Install Tailwind CSS with PostCSS and Autoprefixer
  - Configure Tailwind with custom color palette for AQI indicators
  - Set up Zustand for state management
  - Install React Router for navigation
  - Configure ESLint with TypeScript and Prettier
  - Set up Vitest with React Testing Library
  - _Requirements: 12.1, 12.2, 12.3_
  - Effort: M
  - Dependencies: 1

- [-] 4. Implement backend type definitions
  - Create backend/src/types/aqi.ts with AQIData and related interfaces
  - Create backend/src/types/profile.ts with Profile and CommuterProfile interfaces
  - Create backend/src/types/recommendation.ts with Recommendation and GeminiResponse interfaces
  - Export all types from backend/src/types/index.ts
  - Add Zod schemas for runtime validation of all types
  - _Requirements: 1.2, 3.2, 9.3_
  - Effort: S
  - Dependencies: 2

- [ ] 5. Implement WAQI API service
  - Create backend/src/services/waqiService.ts with getAQI method
  - Implement location parameter handling (city name, coordinates, station ID)
  - Add 10-second timeout with AbortSignal
  - Implement transformResponse method to normalize API response
  - Handle HTTP errors and non-OK status responses
  - _Requirements: 1.1, 1.2, 1.5_
  - Effort: M
  - Dependencies: 4

- [~] 5.1 Write property test for AQI data transformation
  - **Property 1: AQI Data Transformation Consistency**
  - **Validates: Requirements 1.2**
  - Test that transformed AQI values are between 0-500 and pollutants are non-negative
  - Test dominant pollutant validation against allowed values
  - Effort: S
  - Dependencies: 5

- [~] 6. Implement OpenAQ fallback service
  - Create backend/src/services/openaqService.ts with getAQI method
  - Implement location-based query using coordinates
  - Add radius parameter for nearby stations search
  - Implement transformResponse method for OpenAQ format
  - Handle empty results and API errors gracefully
  - _Requirements: 1.3, 1.4_
  - Effort: S
  - Dependencies: 4, 5

- [ ] 7. Implement cache service
  - Create backend/src/services/cacheService.ts using node-cache
  - Implement cache keys with location hashing (SHA-256)
  - Set TTL values: AQI (30 min), Location Search (24 hours), Recommendations (15 min)
  - Add cache get/set methods for all data types
  - Implement cache invalidation methods
  - _Requirements: 1.5, 10.2, Appendix B_
  - Effort: S
  - Dependencies: 4

- [ ] 8. Implement Gemini recommendation service
  - Create backend/src/services/geminiService.ts using google-genai SDK
  - Implement buildPrompt method with system instructions and user profile data
  - Add 5-second timeout for API calls
  - Implement JSON response parsing and validation against schema
  - Add retry logic (max 3 attempts) with circuit breaker pattern
  - Implement fallback to cached recommendations
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_
  - Effort: L
  - Dependencies: 4, 7

- [~] 8.1 Write property test for Gemini response schema validation
  - **Property 3: Recommendation Response Schema Compliance**
  - **Validates: Requirements 9.3**
  - Test that all responses conform to the JSON schema structure
  - Test enum validation for category, priority, profileTarget, overallRiskLevel
  - Test required fields are present and non-empty
  - Effort: M
  - Dependencies: 8

- [~] 9. Implement AQI controller and routes
  - Create backend/src/controllers/aqiController.ts
  - Implement GET /api/aqi/:location endpoint
  - Add query param handling for includeNearby
  - Integrate WAQI primary service with OpenAQ fallback
  - Implement caching at controller level
  - Return appropriate error messages for failures
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 10.1, 16.1_
  - Effort: M
  - Dependencies: 5, 6, 7

- [~] 10. Implement location controller and routes
  - Create backend/src/controllers/locationController.ts
  - Create backend/src/routes/locationRoutes.ts
  - Implement GET /api/locations/search endpoint with country filter
  - Add caching for search results (24-hour TTL)
  - Handle empty results and ambiguous queries
  - _Requirements: 2.1, 2.2, 2.5, 10.1, 10.2_
  - Effort: S
  - Dependencies: 4, 7

- [ ] 11. Implement profile controller and routes
  - Create backend/src/controllers/profileController.ts
  - Create backend/src/routes/profileRoutes.ts
  - Implement GET /api/profiles endpoint (reads from localStorage cache)
  - Implement POST /api/profiles with validation for required fields
  - Implement PUT /api/profiles/:id with partial update support
  - Implement DELETE /api/profiles/:id
  - Add profile type-specific validation (commuteMode, commuteHours for commuter type)
  - _Requirements: 3.2, 3.3, 3.4, 3.6, 10.1, 11.4_
  - Effort: M
  - Dependencies: 4

- [~] 11.1 Write property test for profile validation integrity
  - **Property 2: Profile Validation Integrity**
  - **Validates: Requirements 3.2, 3.3, 11.4**
  - Test that all profile types have correct required fields
  - Test commuter profile has commuteMode and commuteHours defined
  - Test UUID format validation for profile IDs
  - Effort: S
  - Dependencies: 11

- [~] 12. Implement recommendation controller and routes
  - Create backend/src/controllers/recommendationController.ts
  - Create backend/src/routes/recommendationRoutes.ts
  - Implement GET /api/recommendations with location and profileId query params
  - Integrate Gemini service for generating recommendations
  - Implement 5-second timeout with cached fallback
  - Return comprehensive error messages with retry options
  - _Requirements: 4.1, 4.2, 4.3, 4.5, 5.1, 6.1-6.4, 7.1-7.4, 8.1-8.4, 9.1-9.5, 10.1, 16.1_
  - Effort: L
  - Dependencies: 8, 11

- [~] 13. Implement middleware stack
  - Create backend/src/middleware/errorHandler.ts with request ID tracking
  - Create backend/src/middleware/rateLimiter.ts (60 req/min per IP)
  - Create backend/src/middleware/validation.ts with input sanitization
  - Configure CORS with explicit origin whitelist
  - Add circuit breaker state management for external APIs
  - _Requirements: 10.3, 10.4, 10.5, 11.2, 11.5, 11.6, 16.2_
  - Effort: M
  - Dependencies: 9, 10, 11, 12

- [~] 14. Set up Express server entry point
  - Create backend/src/index.ts
  - Configure middleware stack (CORS, rateLimiter, errorHandler)
  - Register all routes (/api/aqi, /api/recommendations, /api/locations, /api/profiles)
  - Add health check endpoint GET /health
  - Implement graceful shutdown handling
  - Test server startup with different PORT configurations
  - _Requirements: 10.1, 10.4, 16.1_
  - Effort: S
  - Dependencies: 9, 10, 11, 12, 13

- [~] 15. Checkpoint - Backend core functionality verified
  - Run all backend unit tests with Jest
  - Verify test coverage meets minimum targets (unit: 80%)
  - Test API endpoints with Supertest (AQI, recommendations, locations, profiles)
  - Test error handling for all failure scenarios
  - Ask the user if questions arise
  - _Requirements: 14.1, 14.2, 14.6, 16.1, 16.3_
  - Effort: M
  - Dependencies: 5, 6, 7, 8, 9, 10, 11, 12, 13, 14

- [~] 16. Implement frontend type definitions
  - Create frontend/src/types/index.ts with all TypeScript interfaces
  - Align with backend API response types
  - Add AQI category type with color mappings
  - Add API error response types
  - _Requirements: 12.1_
  - Effort: S
  - Dependencies: 3

- [~] 17. Create API service layer
  - Create frontend/src/services/api.ts with axios instance
  - Configure base URL from environment variable
  - Implement request/response interceptors for error handling
  - Add retry logic for failed requests
  - Implement offline caching with localStorage
  - _Requirements: 10.4, 12.5, 12.6, 17.5_
  - Effort: S
  - Dependencies: 16

- [~] 18. Create AQI display components
  - Create frontend/src/components/common/AQIIndicator.tsx
  - Implement AQI color coding (green/yellow/orange/red/purple/maroon)
  - Add responsive sizing (small/medium/large)
  - Show pollutant breakdown in tooltip
  - Add aria-labels and screen reader support
  - _Requirements: 1.2, 12.4, 13.1, 13.2, 13.6_
  - Effort: S
  - Dependencies: 3, 16

- [~] 19. Create profile management components
  - Create frontend/src/components/profile/ProfileBadge.tsx with type icons
  - Create frontend/src/components/profile/ProfileForm.tsx with validation
  - Implement commuter-specific fields (commuteMode, commuteHours)
  - Add respiratory condition toggle
  - Implement form validation with error messages
  - _Requirements: 3.1, 3.2, 3.3, 13.1, 13.2, 13.6_
  - Effort: M
  - Dependencies: 3, 16

- [~] 20. Create recommendation components
  - Create frontend/src/components/recommendations/RecommendationCard.tsx
  - Implement priority-based border colors
  - Display justification in dedicated section
  - Add health impact metrics display
  - Add dismiss functionality with state update
  - Ensure keyboard navigation and focus management
  - _Requirements: 5.1, 5.2, 8.1, 13.1, 13.4, 13.5, 13.6_
  - Effort: M
  - Dependencies: 3, 16

- [~] 21. Implement Zustand store for state management
  - Create frontend/src/store/profileStore.ts with profiles and activeProfile
  - Add AQI data state with loading and error states
  - Implement recommendations state management
  - Add location search results state
  - Implement persistence to localStorage
  - _Requirements: 3.4, 3.5, 3.7, 6.2, 12.5, 17.5_
  - Effort: S
  - Dependencies: 3, 16

- [~] 22. Implement custom hooks
  - Create frontend/src/hooks/useAQI.ts for fetching AQI data
  - Create frontend/src/hooks/useProfiles.ts for profile CRUD operations
  - Create frontend/src/hooks/useRecommendations.ts for fetching recommendations
  - Implement error handling and loading states in hooks
  - Add debouncing for search inputs (300ms)
  - _Requirements: 10.4, 12.6, 17.5_
  - Effort: S
  - Dependencies: 17, 21

- [~] 23. Build Dashboard page
  - Create frontend/src/pages/Dashboard.tsx
  - Implement AQI indicator with current reading
  - Add profile selector dropdown with badges
  - Display AI recommendations list
  - Show timestamp of last update
  - Implement pull-to-refresh for data update
  - _Requirements: 1.6, 3.5, 3.7, 12.3, 12.4, 13.1-13.10_
  - Effort: M
  - Dependencies: 18, 19, 20, 22

- [~] 24. Build Location Search page
  - Create frontend/src/pages/LocationSearch.tsx
  - Implement search input with autocomplete
  - Add geolocation button for current position
  - Display search results with station details
  - Save selected location to localStorage
  - Handle ambiguous results with selection modal
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 13.1, 13.4, 13.5_
  - Effort: M
  - Dependencies: 10, 22

- [~] 25. Build Profile Management page
  - Create frontend/src/pages/ProfileManagement.tsx
  - Implement profile list with cards
  - Add create new profile button
  - Implement edit mode with form pre-fill
  - Add delete confirmation dialog
  - Show profile creation timestamp
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.6, 13.1, 13.4, 13.5_
  - Effort: M
  - Dependencies: 19, 21, 22

- [~] 26. Build Daily Plan page
  - Create frontend/src/pages/DailyPlan.tsx
  - Implement color-coded activity timeline
  - Show best/worst outdoor windows
  - Display ventilation timing recommendations
  - Add mask guidance for high AQI days
  - Implement route optimization suggestions
  - _Requirements: 6.2, 7.1, 7.3, 8.2, 13.1, 13.2, 13.6_
  - Effort: L
  - Dependencies: 20, 22

- [~] 27. Configure React Router and App layout
  - Set up React Router with routes (/, /search, /profiles, /daily-plan)
  - Create main layout with navigation header
  - Implement mobile hamburger menu
  - Add high-contrast mode toggle
  - Implement skip-to-content link
  - Configure proper ARIA roles and labels
  - _Requirements: 12.2, 12.3, 13.1, 13.4, 13.7, 13.8, 13.11_
  - Effort: S
  - Dependencies: 3, 23, 24, 25, 26

- [~] 28. Implement accessibility features
  - Add alt text to all icons and images
  - Ensure focus indicators on all interactive elements
  - Implement aria-live regions for dynamic content
  - Add ARIA labels to all form inputs and buttons
  - Test keyboard-only navigation
  - Implement reduced motion preferences
  - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 13.6, 13.7, 13.8, 13.9, 13.10, 13.11_
  - Effort: M
  - Dependencies: 18, 19, 20, 23, 24, 25, 26

- [~] 29. Checkpoint - Frontend core functionality verified
  - Run all frontend unit tests with Vitest
  - Verify test coverage meets minimum targets (unit: 80%)
  - Test React components with React Testing Library
  - Verify accessibility compliance with axe-core
  - Ask the user if questions arise
  - _Requirements: 14.1, 14.3, 14.6, 14.7_
  - Effort: M
  - Dependencies: 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28

- [~] 30. Write backend unit tests
  - Test utility functions for validation and transformation
  - Test AQI data parsing and normalization
  - Test profile validation logic
  - Test cache service operations
  - Mock external API calls for deterministic results
  - _Requirements: 14.2, 14.5_
  - Effort: M
  - Dependencies: 5, 6, 7, 8

- [~] 31. Write backend integration tests
  - Test API endpoints with Supertest
  - Test AQI endpoint with fallback behavior
  - Test recommendation endpoint with Gemini integration
  - Test profile CRUD operations
  - Test error handling for invalid inputs
  - _Requirements: 14.2, 14.5_
  - Effort: M
  - Dependencies: 9, 10, 11, 12, 30

- [~] 32. Write frontend unit tests
  - Test AQI indicator color coding
  - Test recommendation card rendering
  - Test profile form validation
  - Test Zustand store actions
  - Test custom hooks with MSW mocking
  - _Requirements: 14.3, 14.5_
  - Effort: M
  - Dependencies: 18, 19, 20, 21, 22

- [~] 33. Write E2E tests with Playwright
  - Test location search and selection flow
  - Test profile creation and switching
  - Test dashboard loading with recommendations
  - Test error handling for API failures
  - Test offline caching behavior
  - _Requirements: 14.4, 14.5_
  - Effort: L
  - Dependencies: 23, 24, 25, 32

- [~] 34. Checkpoint - All tests passing with coverage targets
  - Run full test suite with coverage report
  - Verify unit test coverage >= 80%
  - Verify integration test coverage >= 70%
  - Review E2E test coverage for critical paths
  - Fix any failing tests
  - Ask the user if questions arise
  - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.6, 14.7_
  - Effort: M
  - Dependencies: 30, 31, 32, 33

- [~] 35. Configure GitHub Actions CI workflow
  - Create .github/workflows/ci.yml
  - Set up Node.js 20 action
  - Configure npm install for monorepo
  - Add backend lint, type-check, test, build steps
  - Add frontend lint, type-check, test, build steps
  - Configure test coverage artifact upload
  - Block merges on failure
  - _Requirements: 15.1, 15.2, 15.3, 14.6_
  - Effort: S
  - Dependencies: 1, 2, 3, 30, 32

- [~] 36. Configure Render deployment for backend
  - Create render.yaml or Render configuration file
  - Set up environment variables in Render dashboard
  - Configure build command: cd backend && npm install && npm run build
  - Configure start command: cd backend && npm start
  - Set up health check endpoint
  - Configure free-tier resource settings
  - _Requirements: 15.4, 15.6_
  - Effort: S
  - Dependencies: 14, 35

- [~] 37. Configure Vercel deployment for frontend
  - Create vercel.json configuration
  - Set up Vercel project and link to GitHub repository
  - Configure environment variables (VITE_API_URL)
  - Set up edge functions for API proxy if needed
  - Configure build command: npm run build
  - Set output directory: dist
  - _Requirements: 15.5, 15.6_
  - Effort: S
  - Dependencies: 27, 35

- [~] 38. Set up production environment configuration
  - Create .env.production with production API keys
  - Configure CORS origin for production frontend URL
  - Set NODE_ENV=production
  - Configure rate limiting for production traffic
  - Test deployment workflow end-to-end
  - _Requirements: 11.1, 11.6, 15.6_
  - Effort: S
  - Dependencies: 36, 37

- [~] 39. Final checkpoint - Production deployment verified
  - Verify CI pipeline runs successfully on main branch
  - Confirm backend deploys to Render
  - Confirm frontend deploys to Vercel
  - Verify all environment variables are configured
  - Test production API endpoints
  - Run final E2E tests on production
  - Ask the user if questions arise
  - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5, 15.6, 17.1-17.5_
  - Effort: M
  - Dependencies: 34, 35, 36, 37, 38

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2", "3"] },
    { "id": 2, "tasks": ["4", "7"] },
    { "id": 3, "tasks": ["5", "6"] },
    { "id": 4, "tasks": ["8", "9", "10", "11"] },
    { "id": 5, "tasks": ["12", "13", "14"] },
    { "id": 6, "tasks": ["15", "16", "17"] },
    { "id": 7, "tasks": ["18", "19", "20", "21", "22"] },
    { "id": 8, "tasks": ["23", "24", "25", "26"] },
    { "id": 9, "tasks": ["27", "28"] },
    { "id": 10, "tasks": ["29"] },
    { "id": 11, "tasks": ["30", "31", "32"] },
    { "id": 12, "tasks": ["33"] },
    { "id": 13, "tasks": ["34"] },
    { "id": 14, "tasks": ["35", "36", "37", "38"] },
    { "id": 15, "tasks": ["39"] }
  ]
}
```