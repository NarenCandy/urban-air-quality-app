/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // AQI color palette based on requirements 12.4
        aqi: {
          good: {
            50: '#f0fdf4',
            100: '#dcfce7',
            500: '#22c55e',     // Green: 0-50
            700: '#15803d',
            800: '#166534',
            900: '#14532d',
          },
          moderate: {
            50: '#fefce8',
            100: '#fef9c3',
            500: '#eab308',     // Yellow: 51-100
            700: '#a16207',
            800: '#854d0e',
            900: '#713f12',
          },
          orange: {
            50: '#fff7ed',
            100: '#ffedd5',
            500: '#f97316',     // Orange: 101-150 (Unhealthy for Sensitive Groups)
            700: '#c2410c',
            800: '#9a3412',
            900: '#7c2d12',
          },
          unhealthy: {
            50: '#fef2f2',
            100: '#fee2e2',
            500: '#ef4444',     // Red: 151-200 (Unhealthy)
            700: '#b91c1c',
            800: '#991b1b',
            900: '#7f1d1d',
          },
          veryUnhealthy: {
            50: '#faf5ff',
            100: '#f3e8ff',
            500: '#a855f7',     // Purple: 201-300 (Very Unhealthy)
            700: '#7e22ce',
            800: '#6b21a8',
            900: '#581c87',
          },
          hazardous: {
            50: '#fdf2f8',
            100: '#fce7f3',
            500: '#dc2626',     // Maroon/Red-700: 301+ (Hazardous)
            700: '#b91c1c',
            800: '#991b1b',
            900: '#7f1d1d',
          },
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}