import type { OpenAQRawResponse } from '../types';

/** Compute AQI sub-indices and identify the dominant pollutant. */
export class OpenAQIndices {
  /**
   * Calculate AQI from measurements
   * This is a simplified calculation - real AQI calculation is more complex
   */
  calculateAQI(
    measurements: NonNullable<OpenAQRawResponse['results']>[0]['measurements'],
  ): number {
    const measurementList = measurements || [];

    const getValue = (param: string): number => {
      const m = measurementList.find((x) => x.parameter === param);
      return m?.value || 0;
    };

    // Simplified AQI calculation based on Indian National AQI
    const pm25 = getValue('pm25');
    const pm10 = getValue('pm10');
    const o3 = getValue('o3');
    const no2 = getValue('no2');
    const so2 = getValue('so2');
    const co = getValue('co');

    // Calculate sub-indices and return the maximum
    const subIndices = [
      pm25 > 0 ? this.subIndexPM25(pm25) : 0,
      pm10 > 0 ? this.subIndexPM10(pm10) : 0,
      o3 > 0 ? this.subIndexO3(o3) : 0,
      no2 > 0 ? this.subIndexNO2(no2) : 0,
      so2 > 0 ? this.subIndexSO2(so2) : 0,
      co > 0 ? this.subIndexCO(co) : 0,
    ];

    return Math.max(...subIndices, 0);
  }

  private subIndexPM25(conc: number): number {
    if (conc <= 30) return (50 / 30) * conc;
    if (conc <= 60) return 50 + ((100 - 50) / (60 - 30)) * (conc - 30);
    if (conc <= 90) return 100 + ((150 - 100) / (90 - 60)) * (conc - 60);
    if (conc <= 120) return 150 + ((200 - 150) / (120 - 90)) * (conc - 90);
    if (conc <= 250) return 200 + ((300 - 200) / (250 - 120)) * (conc - 120);
    // eslint-disable-next-line no-magic-numbers
    return 300 + ((400 - 300) / (250 - 120)) * (conc - 250);
  }

  private subIndexPM10(conc: number): number {
    if (conc <= 50) return (50 / 50) * conc;
    if (conc <= 100) return 50 + ((100 - 50) / (100 - 50)) * (conc - 50);
    if (conc <= 250) return 100 + ((200 - 100) / (250 - 100)) * (conc - 100);
    return 200 + ((300 - 200) / (250 - 100)) * (conc - 250);
  }

  private subIndexO3(conc: number): number {
    if (conc <= 50) return (50 / 50) * conc;
    if (conc <= 100) return 50 + ((100 - 50) / (100 - 50)) * (conc - 50);
    if (conc <= 168) return 100 + ((150 - 100) / (168 - 100)) * (conc - 100);
    if (conc <= 208) return 150 + ((200 - 150) / (208 - 168)) * (conc - 168);
    return 200 + ((300 - 200) / (208 - 168)) * (conc - 208);
  }

  private subIndexNO2(conc: number): number {
    if (conc <= 40) return (50 / 40) * conc;
    if (conc <= 80) return 50 + ((100 - 50) / (80 - 40)) * (conc - 40);
    if (conc <= 180) return 100 + ((200 - 100) / (180 - 80)) * (conc - 80);
    return 200 + ((300 - 200) / (180 - 80)) * (conc - 180);
  }

  private subIndexSO2(conc: number): number {
    if (conc <= 40) return (50 / 40) * conc;
    if (conc <= 80) return 50 + ((100 - 50) / (80 - 40)) * (conc - 40);
    if (conc <= 380) return 100 + ((200 - 100) / (380 - 80)) * (conc - 80);
    return 200 + ((300 - 200) / (380 - 80)) * (conc - 380);
  }

  private subIndexCO(conc: number): number {
    if (conc <= 1) return (50 / 1) * conc;
    if (conc <= 2) return 50 + ((100 - 50) / (2 - 1)) * (conc - 1);
    if (conc <= 10) return 100 + ((200 - 100) / (10 - 2)) * (conc - 2);
    return 200 + ((300 - 200) / (10 - 2)) * (conc - 10);
  }

  /**
   * Get the dominant pollutant
   */
  getDominantPollutant(
    measurements: NonNullable<OpenAQRawResponse['results']>[0]['measurements'],
  ): string {
    if (!measurements || measurements.length === 0) return 'pm25';

    const measurementValues = measurements || [];

    // Calculate sub-index for each pollutant and find the maximum
    const pollutantSubIndices: [string, number][] = [
      [
        'pm25',
        this.subIndexPM25(
          measurementValues.find((m) => m.parameter === 'pm25')?.value || 0,
        ),
      ],
      [
        'pm10',
        this.subIndexPM10(
          measurementValues.find((m) => m.parameter === 'pm10')?.value || 0,
        ),
      ],
      [
        'o3',
        this.subIndexO3(
          measurementValues.find((m) => m.parameter === 'o3')?.value || 0,
        ),
      ],
      [
        'no2',
        this.subIndexNO2(
          measurementValues.find((m) => m.parameter === 'no2')?.value || 0,
        ),
      ],
      [
        'so2',
        this.subIndexSO2(
          measurementValues.find((m) => m.parameter === 'so2')?.value || 0,
        ),
      ],
      [
        'co',
        this.subIndexCO(
          measurementValues.find((m) => m.parameter === 'co')?.value || 0,
        ),
      ],
    ];

    pollutantSubIndices.sort((a, b) => b[1] - a[1]);
    return pollutantSubIndices[0][0];
  }
}
