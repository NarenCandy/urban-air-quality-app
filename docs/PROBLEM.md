# Problem statement and feature mapping

Urban residents need reliable, understandable air-quality information and practical steps to reduce exposure, especially for children, older adults, commuters, and people with respiratory conditions.

| Problem need | Implemented feature | Route / UI |
| --- | --- | --- |
| Real-time AQI lookup by city | Retrieve the latest available station reading, display the AQI band, health advice, and update time | `GET /api/aqi/:location` |
| Location search and autocomplete | Debounced search with selectable city/station results and popular-city shortcuts | `GET /api/locations/search?q=...` |
| Health recommendations by AQI band | Personalized actions based on AQI, pollutant, and selected profile | `GET /api/recommendations` |
| User profiles for sensitivity groups | Create, list, update, and delete household profiles for child, senior, commuter, and general groups | `GET/POST /api/profiles` |

When station data is unavailable, the dashboard identifies the unavailable state and directs users to choose a nearby city or retry later. The AQI category is conveyed with both a text label and a color treatment.
