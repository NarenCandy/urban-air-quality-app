import { GoogleGenerativeAI } from '@google/generative-ai';
import type {
  AQIData,
  CommuterProfile,
  Profile,
  GeminiRecommendationResponse,
} from '../types';
import { validateGeminiResponse } from '../types/recommendation';
import { API_CONFIG } from '../utils/constants';

/** Generate profile-aware health recommendations using Gemini. */
export class GeminiService {
  private genAI: GoogleGenerativeAI | null = null;
  private modelName: string;
  private timeoutMs: number;

  constructor(apiKey?: string) {
    if (apiKey) {
      this.genAI = new GoogleGenerativeAI(apiKey);
    }
    this.modelName = API_CONFIG.GEMINI.MODEL || 'gemini-3.5-flash-lite';
    this.timeoutMs = API_CONFIG.GEMINI.TIMEOUT_MS || 5000;
  }

  /**
   * Build prompt with structured JSON response expectations
   */
  public buildPrompt(aqiData: AQIData, profile: Profile): string {
    const isCommuter = profile.subProfileType === 'commuter';
    const commuter = isCommuter ? (profile as CommuterProfile) : null;
    const profileDetails = commuter
      ? `Commuter using ${commuter.commuteMode}, morning commute: ${commuter.commuteHours.morningStart}-${commuter.commuteHours.morningEnd}, evening commute: ${commuter.commuteHours.eveningStart}-${commuter.commuteHours.eveningEnd}`
      : `${profile.subProfileType} profile`;

    return `
You are an expert environmental health assistant specializing in urban air quality in India.
Analyze the following AQI readings and generate tailored actionable recommendations.

AQI Data:
- City/Station: ${aqiData.city} (${aqiData.station.name})
- AQI: ${aqiData.aqi}
- Dominant Pollutant: ${aqiData.dominantPollutant}
- Pollutants: PM2.5=${aqiData.pollutants.pm25}, PM10=${aqiData.pollutants.pm10}, O3=${aqiData.pollutants.o3}, NO2=${aqiData.pollutants.no2}, SO2=${aqiData.pollutants.so2}, CO=${aqiData.pollutants.co}

Profile:
- Name: ${profile.name}
- Type: ${profile.subProfileType} (${profileDetails})
- Respiratory Condition: ${profile.hasRespiratoryCondition ? 'Yes' : 'No'}

Respond strictly with a JSON object with this exact structure:
{
  "recommendations": [
    {
      "category": "outdoor" | "indoor" | "commute" | "health" | "general",
      "title": "Short title",
      "action": "Specific action advice",
      "justification": "Why this action is recommended",
      "priority": "high" | "medium" | "low",
      "aqiThreshold": number (0-500),
      "profileTarget": "child" | "senior" | "commuter" | "general",
      "healthImpact": {
        "exposureReduction": "Estimated reduction (e.g. 35%)",
        "equivalentDays": "Health context (e.g. saves equivalent of 2 cigarettes)"
      }
    }
  ],
  "dominantPollutant": "${aqiData.dominantPollutant}",
  "overallRiskLevel": "low" | "moderate" | "high" | "severe" | "emergency",
  "summary": "Brief summary of air conditions and critical protective measures"
}
`;
  }

  /**
   * Generate recommendations from Gemini
   */
  async generateRecommendations(
    aqiData: AQIData,
    profile: Profile,
  ): Promise<GeminiRecommendationResponse> {
    if (!this.genAI) {
      throw new Error('GOOGLE_API_KEY is not configured');
    }

    const model = this.genAI.getGenerativeModel({
      model: this.modelName,
    });

    const prompt = this.buildPrompt(aqiData, profile);

    // Timeout promise
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(
        () => reject(new Error('Gemini API call timed out')),
        this.timeoutMs,
      ),
    );

    const callPromise = (async (): Promise<GeminiRecommendationResponse> => {
      const result = await model.generateContent(prompt);
      let text = result.response.text();
      // Clean possible markdown code fences
      text = text
        .replace(/^```json\s*/i, '')
        .replace(/```\s*$/i, '')
        .trim();
      const parsed = JSON.parse(text);
      return validateGeminiResponse(parsed);
    })();

    return Promise.race([callPromise, timeoutPromise]);
  }
}
