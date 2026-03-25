import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f3faf5',
          100: '#dff2e6',
          200: '#bfe4cf',
          300: '#93d0b0',
          400: '#60b98a',
          500: '#3a9d6b',
          600: '#2a7f55',
          700: '#236545',
          800: '#1e5139',
          900: '#193f2f'
        },
        sky: {
          50: '#eef8ff',
          100: '#d9eeff',
          200: '#b4ddff',
          300: '#87c7ff',
          400: '#55aaff',
          500: '#2f87ff',
          600: '#1767ff',
          700: '#0f4ce6',
          800: '#123fb8',
          900: '#14398f'
        }
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'serif'],
        body: ['"Work Sans"', 'sans-serif']
      }
    }
  },
  plugins: []
};

export default config;
